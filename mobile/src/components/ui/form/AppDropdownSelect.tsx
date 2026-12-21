import { useRef, useState } from "react";
import { Ionicons } from "@react-native-vector-icons/ionicons";
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
  useWindowDimensions,
  type ViewInstance,
} from "react-native";

import { Radius, Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/useTheme";
import AppText from "@/components/ui/general/AppText";

type TAppDropdownSelectProps<T extends string> = {
  label?: string;
  compact?: boolean;
  options: readonly T[];
  selected: string;
  onChange: (value: T) => void;
  error?: string;
};

export default function AppDropdownSelect<T extends string>({
  label,
  compact = false,
  options,
  selected,
  onChange,
  error,
}: TAppDropdownSelectProps<T>) {
  const theme = useTheme();
  const triggerRef = useRef<ViewInstance | null>(null);
  const { height: windowHeight } = useWindowDimensions();
  const [isOpen, setIsOpen] = useState(false);
  const [menuPosition, setMenuPosition] = useState({
    top: 0,
    left: 0,
    width: 0,
  });

  function toggleMenu() {
    if (isOpen) {
      setIsOpen(false);
      return;
    }

    triggerRef.current?.measureInWindow((left, top, width, height) => {
      const menuHeight = Math.min(220, options.length * 40);
      const spaceBelow = windowHeight - top - height - Spacing.one;
      const opensAbove =
        spaceBelow < menuHeight && top > menuHeight + Spacing.one;

      setMenuPosition({
        left,
        top: opensAbove
          ? top - menuHeight + Spacing.five
          : top + 2 * height - Spacing.two,
        width,
      });
      setIsOpen(true);
    });
  }

  return (
    <View style={[styles.wrapper, compact && styles.compactWrapper]}>
      {label ? <AppText type="smallBold">{label}</AppText> : null}
      <View ref={triggerRef}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={label ? `${label}: ${selected}` : selected}
          accessibilityState={{
            expanded: isOpen,
            disabled: options.length === 0,
          }}
          disabled={options.length === 0}
          onPress={toggleMenu}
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
      </View>

      <Modal
        animationType="none"
        transparent
        statusBarTranslucent
        visible={isOpen}
        onRequestClose={() => setIsOpen(false)}
      >
        <View style={styles.modalOverlay}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Close options menu"
            onPress={() => setIsOpen(false)}
            style={StyleSheet.absoluteFill}
          />
          <View
            style={[
              styles.menu,
              menuPosition,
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
        </View>
      </Modal>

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
    borderRadius: Radius.medium,
    borderWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: Spacing.two,
  },
  triggerText: { flex: 1 },
  modalOverlay: { flex: 1 },
  menu: {
    position: "absolute",
    maxHeight: 220,
    borderRadius: Radius.medium,
    borderWidth: 1,
    overflow: "hidden",
    zIndex: 1,
    elevation: 8,
  },
  options: { maxHeight: 218 },
  option: {
    minHeight: 40,
    paddingHorizontal: Spacing.three,
    justifyContent: "center",
  },
});
