import { router } from "expo-router";
import { useState } from "react";

import AppFormField from "@/components/ui/form/AppFormField";
import AppPasswordField from "@/components/ui/form/AppPasswordField";
import AppScreen from "@/components/layout/AppScreen";
import AppButton from "@/components/ui/general/AppButton";
import AppText from "@/components/ui/general/AppText";
import { useAuth } from "@/context/AuthContext";
import { getFieldErrors, signInSchema, type FieldErrors } from "@/data/schemas";

export default function SignInScreen() {
  const { signIn } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState("");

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
        console.log("signing in");
        router.replace("/feed")
      },
      onError: setFormError,
      onUnexpectedError: (error) =>
        setFormError(
          error instanceof Error ? error.message : "Could not sign in.",
        ),
    });
  }

  return (
    <AppScreen>
      <AppText type="subtitle">Welcome back</AppText>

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
        placeholder="Your password"
        secureTextEntry
        autoComplete="current-password"
        autoCapitalize="none"
        autoCorrect={false}
        error={errors.password}
      />

      {formError ? <AppText themeColor="danger">{formError}</AppText> : null}

      <AppButton
        content={{ text: "Sign in", order: ["text", "icon"] }}

        onPress={handleSignIn}
      />
      <AppButton
        variant="secondary"
        content={{ text: "Create an account", order: ["text", "icon"] }}
        onPress={() => router.replace("/sign-up")}
      />
      <AppButton
        variant="secondary"
        content={{
          text: "Back to welcome",
          order: ["text", "icon"],
        }}
        onPress={() => router.replace("/")}
      />
    </AppScreen>
  );
}
