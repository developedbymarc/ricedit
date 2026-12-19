export type TActionResult<TData, TError> =
  | { success: true; data: TData }
  | { success: false; error: TError };

export function actionSuccess<TData>(
  data: TData,
): TActionResult<TData, never> {
  return { success: true, data };
}

export function actionFailure<TError>(
  error: TError,
): TActionResult<never, TError> {
  return { success: false, error };
}
