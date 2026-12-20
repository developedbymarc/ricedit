import { router } from "expo-router";
import { useState } from "react";

import AppFormField from "@/components/ui/form/AppFormField";
import AppPasswordField from "@/components/ui/form/AppPasswordField";
import AppScreen from "@/components/layout/AppScreen";
import AppButton from "@/components/ui/general/AppButton";
import AppText from "@/components/ui/general/AppText";
import { useAuth } from "@/context/AuthContext";
import {
  forgotPasswordSchema,
  getFieldErrors,
  resetPasswordRequestSchema,
  signInSchema,
  type FieldErrors,
} from "@/data/schemas";

export default function SignInScreen() {
  const { signIn, requestForgottenPassword, resetForgottenPassword } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [resetMode, setResetMode] = useState(false);
  const [codeSent, setCodeSent] = useState(false);
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState("");
  const [message, setMessage] = useState("");

  function handleSignIn() {
    setFormError("");

    const parsed = signInSchema.safeParse({ email: email.trim(), password });
    if (!parsed.success) {
      setErrors(getFieldErrors(parsed.error));
      return;
    }
    setErrors({});

    signIn(parsed.data.email, parsed.data.password, {
      onSuccess: () => {
        router.replace("/feed")
      },
      onError: setFormError,
      onUnexpectedError: (error) =>
        setFormError(
          error instanceof Error ? error.message : "Could not sign in.",
        ),
    });
  }

  function handleRequestReset() {
    setFormError("");
    setMessage("");
    const parsed = resetPasswordRequestSchema.safeParse({ email: email.trim() });
    if (!parsed.success) {
      setErrors(getFieldErrors(parsed.error));
      return;
    }
    setErrors({});
    requestForgottenPassword(parsed.data.email, {
      onSuccess: () => {
        setCodeSent(true);
        setMessage("If an account exists for this email, a reset code has been sent.");
      },
      onError: setFormError,
      onUnexpectedError: (error) =>
        setFormError(error instanceof Error ? error.message : "Could not send a reset code."),
    });
  }

  function handleConfirmReset() {
    setFormError("");
    const parsed = forgotPasswordSchema.safeParse({
      newPassword,
      confirmPassword,
    });
    if (!parsed.success) {
      setErrors(getFieldErrors(parsed.error));
      return;
    }
    if (!/^[A-Z0-9]{6}$/.test(otp.trim().toUpperCase())) {
      setErrors({ otp: "Enter the 6-character code from your email." });
      return;
    }
    setErrors({});
    resetForgottenPassword(
      email.trim(),
      otp.trim(),
      parsed.data.newPassword,
      parsed.data.confirmPassword,
      {
        onSuccess: () => {
          setResetMode(false);
          setCodeSent(false);
          setPassword("");
          setMessage("Password changed. Sign in with your new password.");
        },
        onError: (error) =>
          setFormError(
            typeof error === "string"
              ? error
              : Object.values(error).find(Boolean) ?? "Could not reset your password.",
          ),
        onUnexpectedError: (error) =>
          setFormError(error instanceof Error ? error.message : "Could not reset your password."),
      },
    );
  }

  return (
    <AppScreen>
      <AppText type="subtitle">
        {resetMode ? "Reset your password" : "Welcome back"}
      </AppText>

      <AppFormField
        label="Email"
        value={email}
        onChangeText={setEmail}
        placeholder="you@example.com"
        keyboardType="email-address"
        autoComplete="email"
        autoCapitalize="none"
        autoCorrect={false}
        editable={!codeSent}
        error={errors.email}
      />
      {resetMode ? (
        codeSent ? (
          <>
            <AppFormField
              label="6-character code"
              value={otp}
              onChangeText={setOtp}
              autoCapitalize="characters"
              autoCorrect={false}
              maxLength={6}
              error={errors.otp}
            />
            <AppPasswordField
              label="New password"
              value={newPassword}
              onChangeText={setNewPassword}
              secureTextEntry
              autoCapitalize="none"
              autoComplete="new-password"
              error={errors.newPassword}
            />
            <AppPasswordField
              label="Confirm new password"
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              secureTextEntry
              autoCapitalize="none"
              error={errors.confirmPassword}
            />
            <AppButton
              content={{ text: "Change password" }}
              onPress={handleConfirmReset}
            />
          </>
        ) : (
          <AppButton
            content={{ text: "Send reset code" }}
            onPress={handleRequestReset}
          />
        )
      ) : (
        <>
          <AppPasswordField
            label="Password"
            value={password}
            onChangeText={setPassword}
            placeholder="Your password"
            secureTextEntry
            autoComplete="current-password"
            autoCapitalize="none"
            autoCorrect={false}
            error={errors.password}
          />
          <AppButton content={{ text: "Sign in" }} onPress={handleSignIn} />
          <AppButton
            variant="secondary"
            content={{ text: "Forgot password?" }}
            onPress={() => {
              setResetMode(true);
              setFormError("");
              setMessage("");
            }}
          />
          <AppButton
            variant="secondary"
            content={{ text: "Create an account" }}
            onPress={() => router.replace("/sign-up")}
          />
        </>
      )}

      {message ? <AppText>{message}</AppText> : null}
      {formError ? <AppText themeColor="danger">{formError}</AppText> : null}

      <AppButton
        variant="secondary"
        content={{
          text: "Back to welcome",
        }}
        onPress={() => router.replace("/")}
      />
    </AppScreen>
  );
}
