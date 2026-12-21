import { randomUUID } from "node:crypto";
import { Router } from "express";
import multer from "multer";
import { z } from "zod";
import { Environment } from "../configuration/Environment.ts";
import { objectStorage } from "../configuration/ObjectStorage.ts";
import { prisma } from "../configuration/Database.ts";
import { requireAuth } from "../middleware/auth.ts";
import { validateSchema } from "../middleware/validateSchema.ts";
import { ImageProcessingService } from "../services/application_services/ImageProcessingService.ts";
import {
  getDewmId,
  getDistroId,
  getQueueStatusId,
  getShellId,
  getTerminalId,
  getVerdictId,
} from "../services/application_services/LookupService.ts";
import { actionFailure, actionSuccess } from "../utils/actionResult.ts";
import { serializeReport, serializeSetup } from "../utils/serializers.ts";

const router = Router();
const imageProcessingService = new ImageProcessingService(Environment.webpQuality);
const thumbnailUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_req, file, callback) => {
    const supportedTypes = new Set([
      "image/avif",
      "image/jpeg",
      "image/png",
      "image/webp",
    ]);
    if (!supportedTypes.has(file.mimetype)) {
      console.warn("[thumbnail-upload] rejected image type", {
        fieldName: file.fieldname,
        mimeType: file.mimetype,
      });
      callback(Object.assign(new Error("Unsupported thumbnail image type"), {
        status: 400,
      }));
      return;
    }
    callback(null, true);
  },
});
const setupFields = {
  title: z.string().trim().min(3).max(60),
  description: z.string().trim().min(10).max(300),
  repoUrl: z.httpUrl(),
  distro: z.string().trim().min(1).max(128),
  dewm: z.string().trim().min(1).max(128),
  shell: z.string().trim().min(1).max(128),
  terminal: z.string().trim().min(1).max(128),
};
const createSetupSchema = z.strictObject(setupFields);
const updateSetupSchema = z
  .strictObject({
    title: setupFields.title.optional(),
    description: setupFields.description.optional(),
    repoUrl: setupFields.repoUrl.optional(),
    distro: setupFields.distro.optional(),
    dewm: setupFields.dewm.optional(),
    shell: setupFields.shell.optional(),
    terminal: setupFields.terminal.optional(),
    removeThumbnail: z.literal("true").optional(),
  })
  .refine((value) => Object.keys(value).length > 0, {
    message: "Provide at least one setup field to update",
  });
const createReportSchema = z.strictObject({
  distro: z.string().trim().min(1).max(128),
  verdict: z.string().trim().min(1).max(32),
  note: z.string().trim().max(280),
});
const queueSchema = z.strictObject({
  status: z.string().trim().min(1).max(64),
});
const browseSchema = z.strictObject({
  searchText: z.string().optional(),
  distro: z.string().optional(),
  dewm: z.string().optional(),
  shell: z.string().optional(),
  terminal: z.string().optional(),
});
const reportFilterSchema = z.strictObject({
  distro: z.string().optional(),
  verdict: z.string().optional(),
});

const setupInclude = {
  distro: true,
  dewm: true,
  shell: true,
  terminal: true,
} as const;
const reportInclude = {
  distro: true,
  verdict: true,
  user: { select: { userName: true } },
} as const;

function routeId(value: string | string[] | undefined): string | null {
  if (typeof value !== "string") return null;
  const parsed = z.uuid().safeParse(value);
  return parsed.success ? parsed.data : null;
}

async function saveThumbnail(file: Express.Multer.File): Promise<string> {
  const blobPath = `setups/${randomUUID()}.webp`;
  console.info("[thumbnail-upload] processing received file", {
    mimeType: file.mimetype,
    size: file.size,
  });
  const webp = await imageProcessingService.toWebp(file.buffer);
  console.info("[thumbnail-upload] processed image", {
    inputSize: file.size,
    outputSize: webp.length,
  });
  await objectStorage.putObject(blobPath, webp, "image/webp");
  console.info("[thumbnail-upload] stored image", {
    outputSize: webp.length,
  });
  return blobPath;
}

async function removeThumbnail(blobPath: string): Promise<void> {
  try {
    await objectStorage.deleteObject(blobPath);
  } catch (error) {
    console.error(`Failed to delete setup thumbnail ${blobPath}`, error);
  }
}

function makeSearchQuery(searchText: string) {
  const search = searchText.trim();
  if (!search) return {};
  return {
    OR: [
      { title: { contains: search, mode: "insensitive" as const } },
      { description: { contains: search, mode: "insensitive" as const } },
      { distro: { name: { contains: search, mode: "insensitive" as const } } },
      { dewm: { name: { contains: search, mode: "insensitive" as const } } },
      { shell: { name: { contains: search, mode: "insensitive" as const } } },
      { terminal: { name: { contains: search, mode: "insensitive" as const } } },
    ],
  };
}

router.get("/", async (req, res) => {
  const parsed = browseSchema.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json(actionFailure("Invalid setup filters"));
    return;
  }
  const filters = parsed.data;
  const setups = await prisma.setup.findMany({
    where: {
      ...makeSearchQuery(filters.searchText ?? ""),
      ...(filters.distro && filters.distro !== "Any"
        ? { distro: { name: { equals: filters.distro, mode: "insensitive" as const } } }
        : {}),
      ...(filters.dewm && filters.dewm !== "Any"
        ? { dewm: { name: { equals: filters.dewm, mode: "insensitive" as const } } }
        : {}),
      ...(filters.shell && filters.shell !== "Any"
        ? { shell: { name: { equals: filters.shell, mode: "insensitive" as const } } }
        : {}),
      ...(filters.terminal && filters.terminal !== "Any"
        ? { terminal: { name: { equals: filters.terminal, mode: "insensitive" as const } } }
        : {}),
    },
    include: setupInclude,
    orderBy: { id: "desc" },
  });
  res.json(
    actionSuccess({
      setups: setups.map((setup) => serializeSetup(setup, objectStorage)),
    }),
  );
});

router.post(
  "/",
  requireAuth,
  thumbnailUpload.single("thumbnail"),
  validateSchema(createSetupSchema),
  async (req, res) => {
    if (req.is("multipart/form-data")) {
      console.info("[thumbnail-upload] parsed create request", {
        hasFile: req.file !== undefined,
        mimeType: req.file?.mimetype,
        size: req.file?.size,
      });
    }
    const input = createSetupSchema.parse(req.body);
    const thumbnailBlobPath = req.file
      ? await saveThumbnail(req.file)
      : "";
    let setup;
    try {
      setup = await prisma.$transaction(async (tx) => {
        const { distro, dewm, shell, terminal, ...fields } = input;
        const distroId = await getDistroId(tx, distro);
        const dewmId = await getDewmId(tx, dewm);
        const shellId = await getShellId(tx, shell);
        const terminalId = await getTerminalId(tx, terminal);
        return tx.setup.create({
          data: {
            ...fields,
            ownerId: req.user!.id,
            thumbnailBlobPath,
            distroId,
            dewmId,
            shellId,
            terminalId,
          },
          include: setupInclude,
        });
      });
    } catch (error) {
      if (thumbnailBlobPath) await removeThumbnail(thumbnailBlobPath);
      throw error;
    }
    res
      .status(201)
      .json(actionSuccess({ setup: serializeSetup(setup, objectStorage) }));
  },
);

router.get("/:id/report", async (req, res) => {
  const setupId = routeId(req.params.id);
  if (!setupId) {
    res.status(400).json(actionFailure("Invalid setup ID"));
    return;
  }
  const parsed = reportFilterSchema.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json(actionFailure("Invalid report filters"));
    return;
  }
  const reports = await prisma.report.findMany({
    where: {
      setupId,
      ...(parsed.data.distro
        ? { distro: { name: { equals: parsed.data.distro, mode: "insensitive" } } }
        : {}),
      ...(parsed.data.verdict
        ? { verdict: { name: { equals: parsed.data.verdict, mode: "insensitive" } } }
        : {}),
    },
    include: reportInclude,
    orderBy: { createdAt: "desc" },
  });
  res.json(actionSuccess({ reports: reports.map(serializeReport) }));
});

router.post(
  "/:id/report",
  requireAuth,
  validateSchema(createReportSchema),
  async (req, res) => {
    const setupId = routeId(req.params.id);
    if (!setupId) {
      res.status(400).json(actionFailure("Invalid setup ID"));
      return;
    }
    const input = createReportSchema.parse(req.body);
    const setupExists = await prisma.setup.findUnique({
      where: { id: setupId },
      select: { id: true },
    });
    if (!setupExists) {
      res.status(404).json(actionFailure("Setup not found"));
      return;
    }
    const report = await prisma.$transaction(async (tx) => {
      const distroId = await getDistroId(tx, input.distro);
      const verdictId = await getVerdictId(tx, input.verdict);
      return tx.report.create({
        data: {
          setupId,
          userId: req.user!.id,
          distroId,
          verdictId,
          note: input.note,
        },
        include: reportInclude,
      });
    });
    res.status(201).json(actionSuccess({ report: serializeReport(report) }));
  },
);

router.put(
  "/:id/queue",
  requireAuth,
  validateSchema(queueSchema),
  async (req, res) => {
    const setupId = routeId(req.params.id);
    if (!setupId) {
      res.status(400).json(actionFailure("Invalid setup ID"));
      return;
    }
    const input = queueSchema.parse(req.body);
    const setup = await prisma.setup.findUnique({
      where: { id: setupId },
      select: { id: true },
    });
    if (!setup) {
      res.status(404).json(actionFailure("Setup not found"));
      return;
    }
    const queueStatusId = await getQueueStatusId(prisma, input.status);
    await prisma.queueEntry.upsert({
      where: { userId_setupId: { userId: req.user!.id, setupId } },
      create: { userId: req.user!.id, setupId, queueStatusId },
      update: { queueStatusId },
    });
    res.json(actionSuccess(null));
  },
);

router.delete("/:id/queue", requireAuth, async (req, res) => {
  const setupId = routeId(req.params.id);
  if (!setupId) {
    res.status(400).json(actionFailure("Invalid setup ID"));
    return;
  }
  await prisma.queueEntry.deleteMany({
    where: { userId: req.user!.id, setupId },
  });
  res.json(actionSuccess(null));
});

router.get("/:id", async (req, res) => {
  const id = routeId(req.params.id);
  if (!id) {
    res.status(400).json(actionFailure("Invalid setup ID"));
    return;
  }
  const setup = await prisma.setup.findUnique({
    where: { id },
    include: setupInclude,
  });
  if (!setup) {
    res.status(404).json(actionFailure("Setup not found"));
    return;
  }
  res.json(actionSuccess({ setup: serializeSetup(setup, objectStorage) }));
});

router.patch(
  "/:id",
  requireAuth,
  thumbnailUpload.single("thumbnail"),
  validateSchema(updateSetupSchema),
  async (req, res) => {
    if (req.is("multipart/form-data")) {
      console.info("[thumbnail-upload] parsed update request", {
        hasFile: req.file !== undefined,
        mimeType: req.file?.mimetype,
        size: req.file?.size,
      });
    }
    const id = routeId(req.params.id);
    if (!id) {
      res.status(400).json(actionFailure("Invalid setup ID"));
      return;
    }
    const input = updateSetupSchema.parse(req.body);
    const existing = await prisma.setup.findFirst({
      where: { id, ownerId: req.user!.id },
      select: { id: true, thumbnailBlobPath: true },
    });
    if (!existing) {
      res.status(404).json(actionFailure("Setup not found"));
      return;
    }
    if (req.file && input.removeThumbnail === "true") {
      res
        .status(400)
        .json(actionFailure("Choose a thumbnail or remove the current one"));
      return;
    }
    const thumbnailChanged =
      req.file !== undefined || input.removeThumbnail === "true";
    const newThumbnailBlobPath = req.file
      ? await saveThumbnail(req.file)
      : undefined;
    let setup;
    try {
      setup = await prisma.$transaction(async (tx) => {
        const {
          distro,
          dewm,
          shell,
          terminal,
          removeThumbnail: _removeThumbnail,
          ...fields
        } = input;
        const data = {
          ...(fields.title !== undefined ? { title: fields.title } : {}),
          ...(fields.description !== undefined
            ? { description: fields.description }
            : {}),
          ...(fields.repoUrl !== undefined ? { repoUrl: fields.repoUrl } : {}),
          ...(distro !== undefined
            ? { distroId: await getDistroId(tx, distro) }
            : {}),
          ...(dewm !== undefined ? { dewmId: await getDewmId(tx, dewm) } : {}),
          ...(shell !== undefined ? { shellId: await getShellId(tx, shell) } : {}),
          ...(terminal !== undefined
            ? { terminalId: await getTerminalId(tx, terminal) }
            : {}),
          ...(thumbnailChanged
            ? { thumbnailBlobPath: newThumbnailBlobPath ?? "" }
            : {}),
        };
        return tx.setup.update({
          where: { id },
          data,
          include: setupInclude,
        });
      });
    } catch (error) {
      if (newThumbnailBlobPath) await removeThumbnail(newThumbnailBlobPath);
      throw error;
    }
    if (
      thumbnailChanged &&
      existing.thumbnailBlobPath &&
      existing.thumbnailBlobPath !== newThumbnailBlobPath
    ) {
      await removeThumbnail(existing.thumbnailBlobPath);
    }
    res.json(actionSuccess({ setup: serializeSetup(setup, objectStorage) }));
  },
);

router.delete("/:id", requireAuth, async (req, res) => {
  const id = routeId(req.params.id);
  if (!id) {
    res.status(400).json(actionFailure("Invalid setup ID"));
    return;
  }
  const setup = await prisma.setup.findFirst({
    where: { id, ownerId: req.user!.id },
    select: { id: true, thumbnailBlobPath: true },
  });
  if (!setup) {
    res.status(404).json(actionFailure("Setup not found"));
    return;
  }
  await prisma.$transaction([
    prisma.report.deleteMany({ where: { setupId: id } }),
    prisma.queueEntry.deleteMany({ where: { setupId: id } }),
    prisma.setup.delete({ where: { id } }),
  ]);
  if (setup.thumbnailBlobPath) await removeThumbnail(setup.thumbnailBlobPath);
  res.json(actionSuccess(null));
});

export default router;
