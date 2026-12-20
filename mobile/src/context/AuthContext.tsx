import { createContext, useContext, type ReactNode } from "react";

import type { FieldErrors } from "@/data/schemas";
import type { TUser } from "@/data/types";
import * as authApi from "@/lib/api/auth";
import * as profileApi from "@/lib/api/profile";
import * as storage from "@/lib/utils/storage";
import { useAppData } from "@/context/AppDataContext";
import type { TActionCallbacks } from "@/context/types";

export type TAuthContext = {
  user: TUser | null;
  hasSeenWalkthrough: boolean;
  getUserName: (userId: string) => string;
  markWalkthroughSeen: (
    callbacks?: TActionCallbacks<void, never>,
  ) => void;
  signUp: (
    userName: string,
    email: string,
    password: string,
    confirmPassword: string,
    callbacks?: TActionCallbacks<"Signed up successfully", "Bad Request">,
  ) => void;
  signIn: (
    email: string,
    password: string,
    callbacks?: TActionCallbacks<string, "Email or password incorrect">,
  ) => void;
  logout: (
    callbacks?: TActionCallbacks<"Logged out successfully", "Not logged in">,
  ) => void;
  resetPassword: (
    currentPassword: string,
    newPassword: string,
    confirmNewPassword: string,
    callbacks?: TActionCallbacks<
      "Password reset successfully",
      string | FieldErrors
    >,
  ) => void;
  resetForgottenPassword: (
    email: string,
    otp: string,
    newPassword: string,
    confirmNewPassword: string,
    callbacks?: TActionCallbacks<
      "Password reset successfully",
      FieldErrors | string
    >,
  ) => void;
  requestForgottenPassword: (
    email: string,
    callbacks?: TActionCallbacks<"Reset code sent", string>,
  ) => void;
  updateProfile: (
    userName?: string,
    bio?: string,
    callbacks?: TActionCallbacks<
      TUser,
      "You must be logged in to update your profile" | "User not found"
    >,
  ) => void;
};

const AuthContext = createContext<TAuthContext | null>(null);

export function useAuth(): TAuthContext {
  const value = useContext(AuthContext);
  if (value === null) {
    throw new Error("useAuth must be used inside AppProvider");
  }
  return value;
}

type TAuthProviderProps = { children: ReactNode };

export function AuthProvider({ children }: TAuthProviderProps) {
  const { data, runMutation } = useAppData();
  const user =
    data.users.find((item) => item.id === data.currentUserId) ?? null;

  const markWalkthroughSeen: TAuthContext["markWalkthroughSeen"] = (
    callbacks,
  ) => {
    const operation = storage
      .saveHasSeenWalkthrough(true)
      .then(() => ({ success: true as const, data: undefined }));
    runMutation(
      operation,
      callbacks,
      "Could not save walkthrough progress.",
    );
  };

  const signIn: TAuthContext["signIn"] = (email, password, callbacks) =>
    runMutation(
      authApi.signIn(email, password),
      callbacks,
      "Could not sign in.",
    );

  const value: TAuthContext = {
    user,
    hasSeenWalkthrough: data.hasSeenWalkthrough,
    getUserName: (userId) =>
      data.users.find((item) => item.id === userId)?.userName ?? "Unknown",
    markWalkthroughSeen,
    signUp: (userName, email, password, confirmPassword, callbacks) =>
      runMutation(
        authApi.signUp(userName, email, password, confirmPassword),
        callbacks,
        "Could not create your account.",
      ),
    signIn,
    logout: (callbacks) =>
      runMutation(
        authApi.logout(),
        callbacks,
        "Could not log out.",
      ),
    resetPassword: (
      currentPassword,
      newPassword,
      confirmNewPassword,
      callbacks,
    ) =>
      runMutation(
        authApi.resetPassword(
          currentPassword,
          newPassword,
          confirmNewPassword,
        ),
        callbacks,
        "Could not reset your password.",
      ),
    resetForgottenPassword: (
      email,
      otp,
      newPassword,
      confirmNewPassword,
      callbacks,
    ) =>
      runMutation(
        authApi.resetForgottenPassword(
          email,
          otp,
          newPassword,
          confirmNewPassword,
        ),
        callbacks,
        "Could not reset your password.",
      ),
    requestForgottenPassword: (email, callbacks) =>
      runMutation(
        authApi.requestForgottenPassword(email),
        callbacks,
        "Could not send a password reset code.",
      ),
    updateProfile: (userName, bio, callbacks) =>
      runMutation(
        profileApi.updateProfile(userName, bio),
        callbacks,
        "Could not update your profile.",
      ),
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
