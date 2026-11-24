import { router } from "expo-router";
import { useState } from "react";

import AppFormField from "@/components/ui/form/AppFormField";
import AppScreen from "@/components/layout/AppScreen";
import AppButton from "@/components/ui/general/AppButton";
import AppText from "@/components/ui/general/AppText";
import { useApp } from "@/context/AppContext";
import { getFieldErrors, signUpSchema, type FieldErrors } from "@/data/schemas";

export default function SignUpScreen() {
  const { signUp } = useApp();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState("");

  async function handleSignUp() {
    setFormError("");

    const parsed = signUpSchema.safeParse({
      name,
      email: email.trim(),
      password,
      confirmPassword,
    });
    if (!parsed.success) {
      setErrors(getFieldErrors(parsed.error));
      return;
    }
    setErrors({});

    signUp(
      parsed.data.userName,
      parsed.data.email,
      parsed.data.password,
      parsed.data.confirmPassword,
    ).then((res) => {
      if (!res.success) {
        setFormError(res.error);
        return;
      }

      router.replace("/feed");
    });
  }

  return (
    <AppScreen>
      <AppText type="subtitle">Create your account</AppText>

      <AppFormField
        label="Name"
        value={name}
        onChangeText={setName}
        placeholder="Your name"
        autoComplete="name"
        error={errors.name}
      />
      <AppFormField
        label="Email"
        value={email}
        onChangeText={setEmail}
        placeholder="you@example.com"
        keyboardType="email-address"
        autoComplete="email"
        autoCapitalize="none"
        autoCorrect={false}
        error={errors.email}
      />
      <AppFormField
        label="Password"
        value={password}
        onChangeText={setPassword}
        placeholder="At least 6 characters"
        secureTextEntry
        autoComplete="new-password"
        autoCapitalize="none"
        error={errors.password}
      />
      <AppFormField
        label="Confirm password"
        value={confirmPassword}
        onChangeText={setConfirmPassword}
        placeholder="Repeat the password"
        secureTextEntry
        autoCapitalize="none"
        error={errors.confirmPassword}
      />

      {formError && <AppText themeColor="danger">{formError}</AppText>}

      <AppButton
        content={{
          text: "Create account",
          order: ["text", "icon"],
        }}
        onPress={handleSignUp}
      />
      <AppButton
        variant="secondary"
        content={{
          text: "I already have an account",
          order: ["text", "icon"],
        }}
        onPress={() => router.replace("/sign-in")}
      />
    </AppScreen>
  );
}
