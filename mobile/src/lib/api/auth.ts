import type { TActionResult, TUser } from "@/data/types";
import {
  changePasswordSchema,
  forgotPasswordSchema,
  getFieldErrors,
  signUpSchema,
} from "@/data/schemas";
import { ApiError, apiRequest } from "@/lib/api/client";
import { toActionResult } from "@/lib/api/actionResult";

type UserResponse = { user: TUser };

export async function getCurrentUser(): Promise<TUser> {
  const response = await apiRequest<UserResponse>("/profile");
  return response.user;
}

export const signIn = async (
  email: string,
  password: string,
): Promise<TActionResult<string, "Email or password incorrect">> => {
  const result = await toActionResult(
    apiRequest<UserResponse>("/auth/sign-in", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),
    () => "Email or password incorrect" as const,
  );
  return result.success ? { success: true, data: result.data.user.id } : result;
};

export const signUp = async (
  userName: string,
  email: string,
  password: string,
  confirmPassword: string,
): Promise<TActionResult<"Signed up successfully", "Bad Request">> => {
  const parsed = signUpSchema.safeParse({
    userName,
    email,
    password,
    confirmPassword,
  });
  if (!parsed.success) return { success: false, error: "Bad Request" };

  const result = await toActionResult(
    apiRequest<UserResponse>("/auth/sign-up", {
      method: "POST",
      body: JSON.stringify(parsed.data),
    }),
    () => "Bad Request" as const,
  );
  return result.success
    ? { success: true, data: "Signed up successfully" }
    : result;
};

export const logout = async (): Promise<
  TActionResult<"Logged out successfully", "Not logged in">
> => {
  const result = await toActionResult(
    apiRequest<void>("/auth/log-out", { method: "POST" }),
    () => "Not logged in" as const,
  );
  return result.success
    ? { success: true, data: "Logged out successfully" }
    : result;
};

export const resetPassword = async (
  currentPassword: string,
  newPassword: string,
  confirmPassword: string,
): Promise<
  TActionResult<
    "Password reset successfully",
    string | Record<string, string | undefined>
  >
> => {
  const parsed = changePasswordSchema.safeParse({
    currentPassword,
    newPassword,
    confirmPassword,
  });
  if (!parsed.success) {
    return { success: false, error: getFieldErrors(parsed.error) };
  }
  const result = await toActionResult(
    apiRequest<void>("/auth/change-password", {
      method: "POST",
      body: JSON.stringify(parsed.data),
    }),
    (error) =>
      error.status === 401
        ? "You must be logged in to change your password"
        : error.message,
  );
  return result.success
    ? { success: true, data: "Password reset successfully" }
    : result;
};

export const requestForgottenPassword = async (
  email: string,
): Promise<TActionResult<"Reset code sent", string>> => {
  const result = await toActionResult(
    apiRequest<{ message: string }>("/auth/reset-password", {
      method: "POST",
      body: JSON.stringify({ email }),
    }),
    (error) => error.message,
  );
  return result.success ? { success: true, data: "Reset code sent" } : result;
};

export const resetForgottenPassword = async (
  email: string,
  otp: string,
  newPassword: string,
  confirmPassword: string,
): Promise<
  TActionResult<
    "Password reset successfully",
    string | Record<string, string | undefined>
  >
> => {
  const parsed = forgotPasswordSchema.safeParse({
    newPassword,
    confirmPassword,
  });
  if (!parsed.success) {
    return { success: false, error: getFieldErrors(parsed.error) };
  }
  const result = await toActionResult(
    apiRequest<void>("/auth/confirm-password-reset", {
      method: "POST",
      body: JSON.stringify({
        email,
        otp,
        newPassword: parsed.data.newPassword,
        confirmPassword: parsed.data.confirmPassword,
      }),
    }),
    (error: ApiError) => error.message,
  );
  return result.success
    ? { success: true, data: "Password reset successfully" }
    : result;
};
