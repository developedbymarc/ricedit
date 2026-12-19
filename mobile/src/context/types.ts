import type { TActionResult } from "@/data/types";

export type TActionCallbacks<TData, TError> = {
  onSuccess?: (data: TData) => void;
  onError?: (error: TError) => void;
  onUnexpectedError?: (error: unknown) => void;
};

export type TMutationRunner = <TData, TError>(
  operation: Promise<TActionResult<TData, TError>>,
  callbacks: TActionCallbacks<TData, TError> | undefined,
  fallback: string,
  onFailure?: (error: TError) => void,
  afterSuccess?: (data: TData) => void | Promise<void>,
) => void;
