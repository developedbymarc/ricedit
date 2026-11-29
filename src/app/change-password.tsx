import { useState } from "react";
import { Alert } from "react-native";

import AppScreen from "@/components/layout/AppScreen";
import AppButton from "@/components/ui/general/AppButton";
import AppText from "@/components/ui/general/AppText";
import AppFormField from "@/components/ui/form/AppFormField";
import AppPasswordField from "@/components/ui/form/AppPasswordField";
import { useApp } from "@/context/AppContext";
import { changePasswordSchema, getFieldErrors, type FieldErrors } from "@/data/schemas";
import { goBack } from "@/lib/utils/navigation";

export default function ChangePasswordScreen() {
  const { user, resetPassword } = useApp();

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState("");

  function handleSave() {
    setFormError("");

    const result = changePasswordSchema.safeParse({ currentPassword, newPassword, confirmPassword });
    if (result.success === false) {
      setErrors(getFieldErrors(result.error));
      return;
    }
    setErrors({});

    if (user === null) {
      setFormError("You must be signed in to reset your password.");
      return;
    }

    resetPassword(
      user.email,
      result.data.currentPassword,
      result.data.newPassword,
      result.data.confirmPassword,
      {
        onSuccess: () =>
          Alert.alert(
            "Password updated",
            "Use your new password next time you sign in.",
            [{ text: "OK", onPress: () => goBack("/profile") }],
          ),
        onError: (error) =>
          setFormError(
            typeof error === "string"
              ? error
              : Object.values(error).find(Boolean) ??
                  "Could not reset your password.",
          ),
        onUnexpectedError: (error) =>
          setFormError(
            error instanceof Error
              ? error.message
              : "Could not reset your password.",
          ),
      },
    );
  }

  return (
    <AppScreen>
      <AppPasswordField
        label="Current password"
        value={currentPassword}
        onChangeText={setCurrentPassword}
        secureTextEntry
        autoCapitalize="none"
        error={errors.currentPassword}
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

      {formError ? <AppText themeColor="danger">{formError}</AppText> : null}

      <AppButton
        content={{ text: "Update password", order: ["text", "icon"] }}
        onPress={handleSave}
      />
    </AppScreen>
  );
}
