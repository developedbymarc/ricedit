import { TActionResult } from "../../data/types";

const API_BASE_URL = (
  process.env.EXPO_PUBLIC_API_URL ?? "http://localhost:3000"
).replace(/\/+$/, "");

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

type ApiActionResult = TActionResult<unknown, string>;

function isApiActionResult(value: unknown): value is ApiActionResult {
  if (value === null || typeof value !== "object") return false;
  if (!("success" in value)) return false;
  return value.success === true
    ? "data" in value
    : value.success === false &&
        "error" in value &&
        typeof value.error === "string";
}

let refreshInProgress: Promise<boolean> | null = null;

async function refreshSession(): Promise<boolean> {
  if (!refreshInProgress) {
    refreshInProgress = fetch(`${API_BASE_URL}/auth/refresh`, {
      method: "POST",
      credentials: "include",
    })
      .then(async (response) => {
        if (response.status === 401) return false;
        await parseResponse<null>(response);
        return true;
      })
      .finally(() => {
        refreshInProgress = null;
      });
  }
  return refreshInProgress;
}

async function parseResponse<T>(response: Response): Promise<T> {
  const body: unknown = await response.json().catch(() => undefined);
  if (!response.ok) {
    const message = isApiActionResult(body) && !body.success
      ? body.error
      : body !== null &&
          typeof body === "object" &&
          "error" in body &&
          typeof body.error === "string"
        ? body.error
        : `Request failed (${response.status})`;
    throw new ApiError(message, response.status);
  }
  if (isApiActionResult(body)) {
    if (!body.success) throw new ApiError(body.error, response.status);
    return body.data as T;
  }
  throw new ApiError("Invalid API response", response.status);
}

export async function apiRequest<T>(
  path: string,
  init: RequestInit = {},
  retryAfterRefresh = true,
): Promise<T> {
  const isFormData =
    typeof FormData !== "undefined" && init.body instanceof FormData;
  const method = init.method ?? "GET";
  if (isFormData) {
    console.info("[api] sending multipart request", { method, path });
  }

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...init,
      credentials: "include",
      headers: {
        ...(init.body && !isFormData
          ? { "Content-Type": "application/json" }
          : {}),
        ...init.headers,
      },
    });
  } catch (error) {
    if (isFormData) {
      console.error("[api] multipart transport failed", {
        method,
        path,
        error: error instanceof Error ? error.message : String(error),
      });
    }
    throw error;
  }

  if (isFormData) {
    console.info("[api] multipart response", { method, path, status: response.status });
  }

  if (
    response.status === 401 &&
    retryAfterRefresh &&
    path !== "/auth/refresh" &&
    (await refreshSession())
  ) {
    return apiRequest<T>(path, init, false);
  }
  return parseResponse<T>(response);
}
