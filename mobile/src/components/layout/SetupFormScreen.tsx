import { router, Stack, useLocalSearchParams } from "expo-router";
import * as ImagePicker from "expo-image-picker";
import { useState } from "react";
import { Image, StyleSheet, View } from "react-native";

import AppToast from "@/components/ui/feedback/AppToast";
import AppDropdownSelect from "@/components/ui/form/AppDropdownSelect";
import AppFormField from "@/components/ui/form/AppFormField";
import AppScreen from "@/components/layout/AppScreen";
import AppButton from "@/components/ui/general/AppButton";
import AppText from "@/components/ui/general/AppText";
import { useAuth } from "@/context/AuthContext";
import { useSetups } from "@/context/SetupsContext";
import { getFieldErrors, setupSchema, type FieldErrors } from "@/data/schemas";
import type { TSetup } from "@/data/types";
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

export default function SetupFormScreen({
  inTab = false,
}: TSetupFormScreenProps) {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { user } = useAuth();
  const { setups, options, addSetup, updateSetup } = useSetups();

  const isEditing = id !== undefined;
  const existingSetup = isEditing
    ? setups.find((item) => item.id === id)
    : undefined;

  const [values, setValues] = useState<TSetupFormState>(
    getInitialValues(existingSetup),
  );
  const [errors, setErrors] = useState<FieldErrors>({});
  const [selectedThumbnail, setSelectedThumbnail] =
    useState<ImagePicker.ImagePickerAsset | null>(null);
  const [removeThumbnail, setRemoveThumbnail] = useState(false);
  const [thumbnailError, setThumbnailError] = useState<string>();

  function changeField(name: keyof TSetupFormState, value: string) {
    setValues((current) => ({ ...current, [name]: value }));
  }

  async function chooseThumbnail() {
    try {
      const permission =
        await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        setThumbnailError("Allow photo library access to choose a thumbnail.");
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        aspect: [16, 9],
        quality: 0.85,
      });
      if (!result.canceled) {
        setSelectedThumbnail(result.assets[0] ?? null);
        setRemoveThumbnail(false);
        setThumbnailError(undefined);
      }
    } catch (error) {
      setThumbnailError(
        error instanceof Error
          ? error.message
          : "Could not open the photo library.",
      );
    }
  }

  const thumbnailUri =
    selectedThumbnail?.uri ??
    (removeThumbnail ? undefined : existingSetup?.thumbnailUrl);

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
        result.data.distro,
        result.data.dewm,
        result.data.shell,
        result.data.terminal,
        { onSuccess: exitForm },
        selectedThumbnail ?? (removeThumbnail ? null : undefined),
      );
    } else {
      addSetup(
        result.data.title,
        result.data.description,
        result.data.repoUrl,
        result.data.distro,
        result.data.dewm,
        result.data.shell,
        result.data.terminal,
        { onSuccess: exitForm },
        selectedThumbnail ?? undefined,
      );
      return;
    }
  }

  return (
    <AppScreen edges={[]}>
      <Stack.Screen
        options={{ title: isEditing ? "Edit setup" : "Create setup" }}
      />
      {thumbnailUri ? (
        <Image
          source={{ uri: thumbnailUri }}
          style={styles.thumbnailPreview}
          resizeMode="cover"
          accessibilityLabel="Selected setup thumbnail"
        />
      ) : (
        <View style={styles.thumbnailPlaceholder}>
          <AppText type="small" themeColor="textSecondary">
            No thumbnail selected
          </AppText>
        </View>
      )}
      <View style={styles.thumbnailActions}>
        <AppButton
          variant="secondary"
          content={{
            text: thumbnailUri ? "Change thumbnail" : "Choose thumbnail",
            icon: "image-outline",
          }}
          onPress={() => void chooseThumbnail()}
        />
        {thumbnailUri ? (
          <AppButton
            variant="secondary"
            content={{ text: "Remove thumbnail" }}
            onPress={() => {
              setSelectedThumbnail(null);
              setRemoveThumbnail(existingSetup?.thumbnailUrl !== undefined);
              setThumbnailError(undefined);
            }}
          />
        ) : null}
      </View>
      {thumbnailError ? (
        <AppText type="small" themeColor="danger">
          {thumbnailError}
        </AppText>
      ) : null}

      <AppFormField
        label="Title"
        value={values.title}
        onChangeText={(text) => changeField("title", text)}
        placeholder="Name your setup"
        error={errors.title}
      />

      <View style={styles.optionRow}>
        <AppDropdownSelect
          compact
          label="Distro"
          options={options.distros}
          selected={values.distro}
          onChange={(value) => changeField("distro", value)}
          error={errors.distro}
        />
        <AppDropdownSelect
          compact
          label="DE / WM"
          options={options.dewms}
          selected={values.dewm}
          onChange={(value) => changeField("dewm", value)}
          error={errors.dewm}
        />
      </View>
      <View style={styles.optionRow}>
        <AppDropdownSelect
          compact
          label="Shell"
          options={options.shells}
          selected={values.shell}
          onChange={(value) => changeField("shell", value)}
          error={errors.shell}
        />
        <AppDropdownSelect
          compact
          label="Terminal"
          options={options.terminals}
          selected={values.terminal}
          onChange={(value) => changeField("terminal", value)}
          error={errors.terminal}
        />
      </View>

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
  );
}

const styles = StyleSheet.create({
  thumbnailPreview: {
    width: "100%",
    aspectRatio: 16 / 9,
    borderRadius: 12,
  },
  thumbnailPlaceholder: {
    width: "100%",
    aspectRatio: 16 / 9,
    alignItems: "center",
    justifyContent: "center",
  },
  thumbnailActions: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  optionRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "flex-start",
    gap: 8,
  },
  multiline: { minHeight: 100, textAlignVertical: "top" },
});
