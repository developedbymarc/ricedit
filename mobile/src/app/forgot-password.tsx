import { router } from "expo-router";
import { useState } from "react";

import AppFormField from "../components/ui/form/AppFormField";
import AppPasswordField from "../components/ui/form/AppPasswordField";
import AppScreen from "../components/layout/AppScreen";
import AppButton from "../components/ui/general/AppButton";
import AppText from "../components/ui/general/AppText";
import { useAuth } from "../context/AuthContext";
import { getFieldErrors, forgotPasswordSchema, type FieldErrors } from "../data/schemas";

export default function ForgotPasswordScreen() {
  const { requestForgottenPassword, resetForgottenPassword } = useAuth();
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [codeSent, setCodeSent] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState("");
  const [message, setMessage] = useState("");

  function requestCode() {
    setFormError("");
    setMessage("");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setErrors({ email: "Enter a valid email address." });
      return;
    }
    setErrors({});
    requestForgottenPassword(email.trim(), {
      onSuccess: () => {
        setCodeSent(true);
        setMessage("If an account exists for this email, a reset code has been sent.");
      },
      onError: setFormError,
      onUnexpectedError: (error: any) =>
        setFormError(error instanceof Error ? error.message : "Could not send a reset code."),
    });
  }

  function confirmReset() {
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
    resetForgottenPassword(email.trim(), otp.trim(), newPassword, confirmPassword, {
      onSuccess: () => router.replace("/sign-in"),
      onError: (error) =>
        setFormError(
          typeof error === "string"
            ? error
            : Object.values(error).find(Boolean) ?? "Could not reset your password.",
        ),
      onUnexpectedError: (error) =>
        setFormError(error instanceof Error ? error.message : "Could not reset your password."),
    });
  }

  return (
    <AppScreen>
      <AppText type="subtitle">Reset your password</AppText>
      <AppFormField
        label="Email"
        value={email}
        onChangeText={setEmail}
        placeholder="you@example.com"
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
        error={errors.email}
      />
      {!codeSent ? (
        <AppButton
          content={{ text: "Send reset code" }}
          onPress={requestCode}
        />
      ) : (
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
            onPress={confirmReset}
          />
        </>
      )}
      {message ? <AppText>{message}</AppText> : null}
      {formError ? <AppText themeColor="danger">{formError}</AppText> : null}
    </AppScreen>
  );
}
