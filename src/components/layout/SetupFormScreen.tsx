import { router, Stack, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { KeyboardAvoidingView, Platform, StyleSheet } from "react-native";

import AppToast from "@/components/ui/feedback/AppToast";
import AppChipSelect from "@/components/ui/form/AppChipSelect";
import AppFormField from "@/components/ui/form/AppFormField";
import AppScreen from "@/components/layout/AppScreen";
import AppButton from "@/components/ui/general/AppButton";
import { useAuth } from "@/context/AuthContext";
import { useSetups } from "@/context/SetupsContext";
import { DESKTOPS_WMS, DISTROS, SHELLS, TERMINALS } from "@/data/options";
import { getFieldErrors, setupSchema, type FieldErrors } from "@/data/schemas";
import type {
  TDistro,
  TDesktopWM,
  TSetup,
  TShell,
  TTerminal,
} from "@/data/types";
import { goBack } from "@/lib/utils/navigation";

type TSetupFormState = {
  title: string;
  distro: string;
  dewm: string;
  shell: string;
  terminal: string;
  description: string;
  repoUrl: string;
};

const emptyForm: TSetupFormState = {
  title: "",
  distro: "",
  dewm: "",
  shell: "",
  terminal: "",
  description: "",
  repoUrl: "",
};

function getInitialValues(setup: TSetup | undefined): TSetupFormState {
  if (setup === undefined) return emptyForm;
  return {
    title: setup.title,
    distro: setup.distro,
    dewm: setup.dewm,
    shell: setup.shell,
    terminal: setup.terminal,
    description: setup.description,
    repoUrl: setup.repoUrl,
  };
}

type TSetupFormScreenProps = {
  inTab?: boolean;
};

export default function SetupFormScreen({ inTab = false }: TSetupFormScreenProps) {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { user } = useAuth();
  const { setups, addSetup, updateSetup } = useSetups();

  const isEditing = id !== undefined;
  const existingSetup = isEditing
    ? setups.find((item) => item.id === id)
    : undefined;

  const [values, setValues] = useState<TSetupFormState>(
    getInitialValues(existingSetup),
  );
  const [errors, setErrors] = useState<FieldErrors>({});

  function changeField(name: keyof TSetupFormState, value: string) {
    setValues((current) => ({ ...current, [name]: value }));
  }

  if (isEditing && existingSetup === undefined) {
    return (
      <AppScreen centered>
        <AppToast
          isError
          title="Setup not found"
          actions={[
            {
              actionContent: {
                text: "Back to feed",
              },
              onAction: () => goBack("/feed"),
            },
          ]}
        />
      </AppScreen>
    );
  }

  if (
    existingSetup !== undefined &&
    user !== null &&
    existingSetup.ownerId !== user.id
  ) {
    return (
      <AppScreen centered>
        <AppToast
          isError
          title="You can only edit your own setups"
          actions={[
            {
              actionContent: {
                text: "Back to feed",
              },
              onAction: () => goBack("/feed"),
            },
          ]}
        />
      </AppScreen>
    );
  }

  const editedId = existingSetup?.id;
  const exitForm = () => {
    if (inTab) {
      router.replace("/feed");
      return;
    }

    goBack("/feed");
  };

  function handleSave() {
    const result = setupSchema.safeParse({
      title: values.title,
      distro: values.distro,
      dewm: values.dewm,
      shell: values.shell,
      terminal: values.terminal,
      description: values.description,
      repoUrl: values.repoUrl.trim(),
    });

    if (result.success === false) {
      setErrors(getFieldErrors(result.error));
      return;
    }
    setErrors({});

    if (editedId !== undefined) {
      updateSetup(
        editedId,
        result.data.title,
        result.data.description,
        result.data.repoUrl,
        result.data.distro as TDistro,
        result.data.dewm as TDesktopWM,
        result.data.shell as TShell,
        result.data.terminal as TTerminal,
        { onSuccess: exitForm },
      );
    } else {
      addSetup(
        result.data.title,
        result.data.description,
        result.data.repoUrl,
        result.data.distro as TDistro,
        result.data.dewm as TDesktopWM,
        result.data.shell as TShell,
        result.data.terminal as TTerminal,
        { onSuccess: exitForm },
      );
      return;
    }
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={styles.container}
    >
      <AppScreen>
        {!inTab && (
          <Stack.Screen
            options={{ title: isEditing ? "Edit setup" : "Create setup" }}
          />
        )}
        <AppFormField
          label="Title"
          value={values.title}
          onChangeText={(text) => changeField("title", text)}
          placeholder="Name your setup"
          error={errors.title}
        />

        <AppChipSelect
          label="Distro"
          options={DISTROS}
          selected={values.distro}
          onChange={(value) => changeField("distro", value)}
          error={errors.distro}
        />
        <AppChipSelect
          label="DE / WM"
          options={DESKTOPS_WMS}
          selected={values.dewm}
          onChange={(value) => changeField("dewm", value)}
          error={errors.dewm}
        />
        <AppChipSelect
          label="Shell"
          options={SHELLS}
          selected={values.shell}
          onChange={(value) => changeField("shell", value)}
          error={errors.shell}
        />
        <AppChipSelect
          label="Terminal"
          options={TERMINALS}
          selected={values.terminal}
          onChange={(value) => changeField("terminal", value)}
          error={errors.terminal}
        />

        <AppFormField
          label="Description"
          value={values.description}
          onChangeText={(text) => changeField("description", text)}
          placeholder="What makes this setup special?"
          multiline
          numberOfLines={4}
          style={styles.multiline}
          error={errors.description}
        />
        <AppFormField
          label="Dotfiles repo link"
          value={values.repoUrl}
          onChangeText={(text) => changeField("repoUrl", text)}
          placeholder="https://github.com/you/dotfiles"
          keyboardType="url"
          autoCapitalize="none"
          autoCorrect={false}
          error={errors.repoUrl}
        />

        <AppButton
          content={{
            text: isEditing ? "Save changes" : "Publish setup",
          }}
          onPress={handleSave}
        />
        <AppButton
          variant="secondary"
          content={{ text: "Cancel" }}
          onPress={exitForm}
        />
      </AppScreen>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  multiline: { minHeight: 100, textAlignVertical: "top" },
});
