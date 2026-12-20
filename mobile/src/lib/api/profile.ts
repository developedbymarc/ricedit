import type { TActionResult, TQueueEntry, TSetup, TUser } from "@/data/types";
import { apiRequest } from "@/lib/api/client";
import { toActionResult } from "@/lib/api/actionResult";

type UserResponse = { user: TUser };

export async function getMyProfile(): Promise<TUser> {
  const response = await apiRequest<UserResponse>("/profile");
  return response.user;
}

export async function getProfile(userId: string): Promise<TUser> {
  const response = await apiRequest<UserResponse>(
    `/profile/${encodeURIComponent(userId)}`,
  );
  return response.user;
}

export async function getMyQueue(): Promise<
  { setup: TSetup; status: TQueueEntry["status"] }[]
> {
  const response = await apiRequest<{
    queue: { setup: TSetup; status: TQueueEntry["status"] }[];
  }>("/profile/queue");
  return response.queue;
}

export const updateProfile = async (
  userName?: string,
  bio?: string,
): Promise<
  TActionResult<
    TUser,
    "You must be logged in to update your profile" | "User not found"
  >
> => {
  const result = await toActionResult(
    apiRequest<UserResponse>("/profile", {
      method: "PATCH",
      body: JSON.stringify({
        ...(userName !== undefined ? { userName } : {}),
        ...(bio !== undefined ? { bio } : {}),
      }),
    }),
    (error) =>
      error.status === 401
        ? "You must be logged in to update your profile"
        : "User not found",
  );
  return result.success
    ? { success: true, data: result.data.user }
    : result;
}
