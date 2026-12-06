import type { ReactNode } from "react";
import { StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";

import { Spacing } from "@/constants/theme";
import AppButton from "@/components/ui/general/AppButton";

export type TAppCollapsibleProps = {
  expanded: boolean;
  onExpandedChange: (expanded: boolean) => void;
  showLabel?: string;
  hideLabel?: string;
  headerAction?: ReactNode;
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
};

export default function AppCollapsible({
  expanded,
  onExpandedChange,
  showLabel = "Show",
  hideLabel = "Hide",
  headerAction,
  children,
  style,
}: TAppCollapsibleProps) {
  return (
    <View style={[styles.container, style]}>
      <View style={styles.header}>
        <AppButton
          variant="secondary"
          style={styles.toggle}
          content={{
            text: expanded ? hideLabel : showLabel,
            icon: expanded ? "chevron-up-outline" : "chevron-down-outline",
          }}
          onPress={() => onExpandedChange(!expanded)}
        />
        {headerAction && <View style={styles.headerAction}>{headerAction}</View>}
      </View>

      {expanded && <View style={styles.content}>{children}</View>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: Spacing.two },
  header: {
    flexDirection: "row",
    gap: Spacing.two,
  },
  toggle: { flex: 1 },
  headerAction: {
    flex: 1,
    alignItems: "stretch",
  },
  content: { gap: Spacing.three },
});
