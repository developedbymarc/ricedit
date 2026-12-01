import { useState } from "react";

import AppFormField from "@/components/ui/form/AppFormField";
import AppScreen from "@/components/layout/AppScreen";
import AppButton from "@/components/ui/general/AppButton";
import AppText from "@/components/ui/general/AppText";
import { useAuth } from "@/context/AuthContext";
import { getFieldErrors, profileSchema, type FieldErrors } from "@/data/schemas";
import { goBack } from "@/lib/utils/navigation";

export default function EditProfileScreen() {
  const { user, updateProfile } = useAuth();

  const [name, setName] = useState(user?.userName ?? "");
  const [bio, setBio] = useState(user === null ? "" : user.bio);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState("");

  function handleSave() {
    setFormError("");
    const result = profileSchema.safeParse({ name, bio });
    if (result.success === false) {
      setErrors(getFieldErrors(result.error));
      return;
    }

    setErrors({});
    updateProfile(result.data.name, result.data.bio, {
      onSuccess: () => goBack("/profile"),
      onError: setFormError,
      onUnexpectedError: (error) =>
        setFormError(
          error instanceof Error ? error.message : "Could not update your profile.",
        ),
    });
  }

  return (
    <AppScreen>
      <AppFormField
        label="Username"
        value={name}
        onChangeText={setName}
        placeholder="Your username"
        autoCapitalize="none"
        error={errors.name}
      />
      <AppFormField
        label="Bio"
        value={bio}
        onChangeText={setBio}
        placeholder="A line about you"
        maxLength={120}
        error={errors.bio}
      />

      {formError ? <AppText themeColor="danger">{formError}</AppText> : null}

      <AppButton
        content={{ text: "Save profile", order: ["text", "icon"] }}
        onPress={handleSave}
      />
      <AppButton
        variant="secondary"
        content={{ text: "Cancel", order: ["text", "icon"] }}
        onPress={() => goBack("/profile")}
      />
    </AppScreen>
  );
}
