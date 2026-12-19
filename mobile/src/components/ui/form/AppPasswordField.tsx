import { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { Ionicons } from "@react-native-vector-icons/ionicons";

import { Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/useTheme";
import AppTextInput from "@/components/ui/form/AppTextInput";
import AppText from "@/components/ui/general/AppText";
import type { TAppFormFieldProps } from "@/components/ui/form/AppFormField";

export default function AppPasswordField({
  label,
  error,
  ...inputProps
}: TAppFormFieldProps) {
  const [visible, setVisible] = useState(false);
  const theme = useTheme();

  return (
    <View style={styles.field}>
      <AppText type="smallBold">{label}</AppText>
      <View style={styles.inputContainer}>
        <AppTextInput
          {...inputProps}
          secureTextEntry={!visible}
          style={styles.input}
        />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={visible ? "Hide password" : "Show password"}
          accessibilityState={{ selected: visible }}
          hitSlop={8}
          onPress={() => setVisible((current) => !current)}
          style={styles.visibilityButton}
        >
          <Ionicons
            name={visible ? "eye-off-outline" : "eye-outline"}
            size={20}
            color={theme.textSecondary}
          />
        </Pressable>
      </View>
      {error && (
        <AppText type="small" themeColor="danger">
          {error}
        </AppText>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  field: { gap: Spacing.one },
  inputContainer: { position: "relative", justifyContent: "center" },
  input: { paddingRight: Spacing.eight },
  visibilityButton: {
    position: "absolute",
    right: Spacing.three,
    padding: Spacing.one,
  },
});
