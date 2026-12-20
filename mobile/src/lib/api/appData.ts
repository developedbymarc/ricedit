import type { TAppData, TUser } from "@/data/types";
import * as authApi from "../api/auth";
import { ApiError } from "../api/client";
import * as profileApi from "../api/profile";
import * as setupApi from "../api/setup";
import { loadHasSeenWalkthrough } from "../utils/storage";

export async function loadBackendAppData(): Promise<TAppData> {
  const [setups, options, hasSeenWalkthrough, currentUser] = await Promise.all([
    setupApi.getSetups(),
    setupApi.getOptions(),
    loadHasSeenWalkthrough(),
    authApi.getCurrentUser().catch((error: unknown) => {
      if (error instanceof ApiError && error.status === 401) return null;
      throw error;
    }),
  ]);

  const profileIds = [...new Set(setups.map((setup) => setup.ownerId))].filter(
    (id) => id !== currentUser?.id,
  );
  const [otherProfiles, queue, reportGroups] = await Promise.all([
    Promise.all(
      profileIds.map((id) =>
        profileApi.getProfile(id).catch((error: unknown) => {
          if (error instanceof ApiError && error.status === 404) return null;
          throw error;
        }),
      ),
    ),
    currentUser ? profileApi.getMyQueue() : Promise.resolve([]),
    Promise.all(
      setups.map(async (setup) => ({
        setupId: setup.id,
        reports: await setupApi.getReportsForSetup(setup.id),
      })),
    ),
  ]);

  const users: TUser[] = [
    ...(currentUser ? [currentUser] : []),
    ...otherProfiles.filter((user): user is TUser => user !== null),
  ];
  return {
    options,
    users,
    setups,
    queue: queue.map((entry) => ({
      userId: currentUser!.id,
      setupId: entry.setup.id,
      status: entry.status,
    })),
    reports: reportGroups.flatMap((group) => group.reports),
    currentUserId: currentUser?.id ?? null,
    hasSeenWalkthrough,
  };
}
