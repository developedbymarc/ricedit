import { Router } from "express";
import { prisma } from "../configuration/Database.ts";
import { actionSuccess } from "../utils/actionResult.ts";

const router = Router();

router.get("/", async (_req, res) => {
  const [distros, dewms, shells, terminals, queueStatuses, verdicts] =
    await Promise.all([
      prisma.distro.findMany({ orderBy: { id: "asc" }, select: { name: true } }),
      prisma.dEWM.findMany({ orderBy: { id: "asc" }, select: { name: true } }),
      prisma.shell.findMany({ orderBy: { id: "asc" }, select: { name: true } }),
      prisma.terminal.findMany({ orderBy: { id: "asc" }, select: { name: true } }),
      prisma.queueStatus.findMany({
        orderBy: { id: "asc" },
        select: { name: true },
      }),
      prisma.verdict.findMany({ orderBy: { id: "asc" }, select: { name: true } }),
    ]);

  res.json(
    actionSuccess({
      options: {
        distros: distros.map(({ name }) => name),
        dewms: dewms.map(({ name }) => name),
        shells: shells.map(({ name }) => name),
        terminals: terminals.map(({ name }) => name),
        queueStatuses: queueStatuses.map(({ name }) => name),
        verdicts: verdicts.map(({ name }) => name),
      },
    }),
  );
});

export default router;
