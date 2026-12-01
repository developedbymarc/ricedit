import { router } from "expo-router";
import { useState } from "react";

import AppFormField from "@/components/ui/form/AppFormField";
import AppPasswordField from "@/components/ui/form/AppPasswordField";
import AppScreen from "@/components/layout/AppScreen";
import AppButton from "@/components/ui/general/AppButton";
import AppText from "@/components/ui/general/AppText";
import { useAuth } from "@/context/AuthContext";
import { getFieldErrors, signUpSchema, type FieldErrors } from "@/data/schemas";

export default function SignUpScreen() {
  const { signUp } = useAuth();

  const [userName, setUserName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState("");

  function handleSignUp() {
    setFormError("");

    const parsed = signUpSchema.safeParse({
      userName,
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
      {
        onSuccess: () => router.replace("/sign-in"),
        onError: setFormError,
        onUnexpectedError: (error) =>
          setFormError(
            error instanceof Error ? error.message : "Could not create account.",
          ),
      },
    );
  }

  return (
    <AppScreen>
      <AppText type="subtitle">Create your account</AppText>

      <AppFormField
        label="Username"
        value={userName}
        onChangeText={setUserName}
        placeholder="Your username"
        autoComplete="username"
        error={errors.userName}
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
      <AppPasswordField
        label="Password"
        value={password}
        onChangeText={setPassword}
        placeholder="myV3ryS3cur3P@ssw0rd"
        secureTextEntry
        autoComplete="new-password"
        autoCapitalize="none"
        error={errors.password}
      />
      <AppPasswordField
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
