import type { ObjectStorageService } from "../services/external_services/ObjectStorageService.ts";

export function serializeSetup(
  setup: {
    id: string;
    ownerId: string;
    title: string;
    description: string;
    repoUrl: string;
    thumbnailBlobPath: string;
    distro: { name: string };
    dewm: { name: string };
    shell: { name: string };
    terminal: { name: string };
  },
  objectStorage: Pick<ObjectStorageService, "getPublicUrl">,
) {
  return {
    id: setup.id,
    ownerId: setup.ownerId,
    title: setup.title,
    description: setup.description,
    repoUrl: setup.repoUrl,
    ...(setup.thumbnailBlobPath
      ? { thumbnailUrl: objectStorage.getPublicUrl(setup.thumbnailBlobPath) }
      : {}),
    distro: setup.distro.name,
    dewm: setup.dewm.name,
    shell: setup.shell.name,
    terminal: setup.terminal.name,
  };
}

export function serializeReport(
  report: {
    id: string;
    setupId: string;
    userId: string;
    note: string;
    createdAt: Date;
    distro: { name: string };
    verdict: { name: string };
    user: { userName: string };
  },
) {
  return {
    id: report.id,
    setupId: report.setupId,
    userId: report.userId,
    userName: report.user.userName,
    distro: report.distro.name,
    verdict: report.verdict.name,
    note: report.note,
    createdAt: report.createdAt.getTime(),
  };
}
