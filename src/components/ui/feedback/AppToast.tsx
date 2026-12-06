import { useEffect, useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { Ionicons } from "@react-native-vector-icons/ionicons";

import { Radius, Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/useTheme";
import AppView from "@/components/ui/general/AppView";
import AppText from "@/components/ui/general/AppText";
import AppButton, {
  type TButtonContent,
} from "@/components/ui/general/AppButton";

type TToastAction = {
  actionContent: TButtonContent;
  onAction: () => void;
}

export type TToastProps = {
  title: string;
  message?: string;
  isError?: boolean;
  actions: TToastAction[];
  onDismiss?: () => void;
};

export default function AppToast({
  title,
  message,
  isError = false,
  actions,
  onDismiss,
}: TToastProps) {
  const [isDismissed, setIsDismissed] = useState(false);
  const theme = useTheme();

  useEffect(() => {
    setIsDismissed(false);
  }, [title, message]);

  function dismiss() {
    setIsDismissed(true);
    onDismiss?.();
  }

  if (isDismissed) return null;

  return (
    <AppView themeColor="backgroundElement" style={[styles.container, { borderColor: theme.border }]}>
      <View style={styles.header}>
        <AppText themeColor={isError ? "danger" : "text"} style={styles.title}>
          {title}
        </AppText>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Dismiss notification"
          hitSlop={Spacing.two}
          onPress={dismiss}
          style={styles.dismissButton}
        >
          <Ionicons name="close" size={20} color={theme.textSecondary} />
        </Pressable>
      </View>
      {message && (
        <AppText type="small" themeColor="textSecondary" style={styles.centerText}>
          {message}
        </AppText>
      )}
      {actions.map(({ actionContent, onAction }, index) => (
        <AppButton
          key={`${"text" in actionContent ? actionContent.text : actionContent.icon}-${index}`}
          content={actionContent}
          onPress={onAction}
        />
      ))}
    </AppView>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: Spacing.five,
    left: Spacing.five,
    right: Spacing.five,
    zIndex: 999,
    padding: Spacing.three,
    borderWidth: 1,
    borderRadius: Radius.medium,
    gap: Spacing.two,
  },
  header: { flexDirection: "row", alignItems: "center" },
  title: {
    flex: 1,
    fontSize: 18,
    fontWeight: "700",
  },
  dismissButton: { padding: Spacing.one },
  centerText: { textAlign: "left" },
});
