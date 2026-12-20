import { useState } from "react";
import { Ionicons } from "@react-native-vector-icons/ionicons";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";

import { Radius, Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/useTheme";
import AppText from "@/components/ui/general/AppText";

type TAppChipSelectProps<T extends string> = {
  label?: string;
  compact?: boolean;
  options: readonly T[];
  selected: string;
  onChange: (value: T) => void;
  error?: string;
};

export default function AppChipSelect<T extends string>({
  label,
  compact = false,
  options,
  selected,
  onChange,
  error,
}: TAppChipSelectProps<T>) {
  const theme = useTheme();
  const [isOpen, setIsOpen] = useState(false);

  return (
    <View style={[styles.wrapper, compact && styles.compactWrapper]}>
      {label ? <AppText type="smallBold">{label}</AppText> : null}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label ? `${label}: ${selected}` : selected}
        accessibilityState={{ expanded: isOpen, disabled: options.length === 0 }}
        disabled={options.length === 0}
        onPress={() => setIsOpen((open) => !open)}
        style={[
          styles.trigger,
          {
            backgroundColor: theme.backgroundElement,
            borderColor: theme.border,
          },
        ]}
      >
        <AppText type="small" numberOfLines={1} style={styles.triggerText}>
          {selected || `Choose ${label?.toLowerCase() ?? "an option"}`}
        </AppText>
        <Ionicons
          name={isOpen ? "chevron-up" : "chevron-down"}
          color={theme.textSecondary}
          size={18}
        />
      </Pressable>

      {isOpen ? (
        <View
          style={[
            styles.menu,
            {
              backgroundColor: theme.backgroundElement,
              borderColor: theme.border,
            },
          ]}
        >
          <ScrollView
            nestedScrollEnabled
            keyboardShouldPersistTaps="handled"
            style={styles.options}
          >
            {options.map((option) => {
              const isSelected = option === selected;
              return (
                <Pressable
                  key={option}
                  accessibilityRole="button"
                  accessibilityState={{ selected: isSelected }}
                  onPress={() => {
                    onChange(option);
                    setIsOpen(false);
                  }}
                  style={[
                    styles.option,
                    {
                      backgroundColor: isSelected
                        ? theme.accent
                        : theme.backgroundElement,
                    },
                  ]}
                >
                  <AppText
                    type="small"
                    themeColor={isSelected ? "accentForeground" : "text"}
                  >
                    {option}
                  </AppText>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>
      ) : null}

      {error ? (
        <AppText type="small" themeColor="danger">
          {error}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: Spacing.one,
  },
  compactWrapper: { flex: 1, minWidth: 140 },
  trigger: {
    minHeight: 44,
    paddingHorizontal: Spacing.three,
    borderRadius: Radius.full,
    borderWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: Spacing.two,
  },
  triggerText: { flex: 1 },
  menu: {
    maxHeight: 220,
    borderRadius: Radius.medium,
    borderWidth: 1,
    overflow: "hidden",
  },
  options: { maxHeight: 218 },
  option: {
    minHeight: 40,
    paddingHorizontal: Spacing.three,
    justifyContent: "center",
  },
});
