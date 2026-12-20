import type { TActionResult } from "@/data/types";
import { ApiError } from "@/lib/api/client";

export async function toActionResult<TData, TError>(
  operation: Promise<TData>,
  mapError: (error: ApiError) => TError,
): Promise<TActionResult<TData, TError>> {
  try {
    return { success: true, data: await operation };
  } catch (error) {
    if (error instanceof ApiError) {
      return { success: false, error: mapError(error) };
    }
    throw error;
  }
}
