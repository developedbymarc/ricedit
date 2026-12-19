import { Router } from "express";
import { z } from "zod";
import { prisma } from "../configuration/Database.ts";
import { requireAuth } from "../middleware/auth.ts";
import { validateSchema } from "../middleware/validateSchema.ts";
import { objectStorage } from "../configuration/ObjectStorage.ts";
import { actionFailure, actionSuccess } from "../utils/actionResult.ts";
import { serializeSetup } from "../utils/serializers.ts";

const router = Router();

const updateProfileSchema = z
  .strictObject({
    userName: z.string().trim().min(2).max(24).optional(),
    bio: z.string().trim().max(120).optional(),
  })
  .refine((value) => value.userName !== undefined || value.bio !== undefined, {
    message: "Provide at least one profile field to update",
  });

router.get("/", requireAuth, async (req, res) => {
  const user = await prisma.user.findUnique({
    where: { id: req.user!.id },
    select: { id: true, userName: true, email: true, bio: true },
  });
  if (!user) {
    res.status(401).json(actionFailure("Unauthorized"));
    return;
  }
  res.json(actionSuccess({ user }));
});

router.patch(
  "/",
  requireAuth,
  validateSchema(updateProfileSchema),
  async (req, res) => {
    const input = updateProfileSchema.parse(req.body);
    const user = await prisma.user.update({
      where: { id: req.user!.id },
      data: {
        ...(input.userName !== undefined ? { userName: input.userName } : {}),
        ...(input.bio !== undefined ? { bio: input.bio } : {}),
      },
      select: { id: true, userName: true, email: true, bio: true },
    });
    res.json(actionSuccess({ user }));
  },
);

router.get("/queue", requireAuth, async (req, res) => {
  const entries = await prisma.queueEntry.findMany({
    where: { userId: req.user!.id },
    include: {
      setup: {
        include: { distro: true, dewm: true, shell: true, terminal: true },
      },
      queueStatus: true,
    },
  });
  res.json(
    actionSuccess({
      queue: entries.map((entry) => ({
        setup: serializeSetup(entry.setup, objectStorage),
        status: entry.queueStatus.name,
      })),
    }),
  );
});

router.get("/:userId", async (req, res) => {
  const userId = z.uuid().safeParse(req.params.userId);
  if (!userId.success) {
    res.status(400).json(actionFailure("Invalid user ID"));
    return;
  }
  const user = await prisma.user.findUnique({
    where: { id: userId.data },
    select: { id: true, userName: true, bio: true },
  });
  if (!user) {
    res.status(404).json(actionFailure("User not found"));
    return;
  }
  res.json(actionSuccess({ user }));
});

export default router;
