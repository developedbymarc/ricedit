import { MaxContentWidth, Spacing } from "@/constants/theme";
import type { ReactNode, Ref } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  RefreshControl,
  ScrollView,
  type ScrollViewInstance,
  StyleProp,
  StyleSheet,
  ViewStyle,
} from "react-native";
import { SafeAreaView, type Edge } from "react-native-safe-area-context";
import AppView from "@/components/ui/general/AppView";

type TAppScreenProps = {
  children: ReactNode;
  footer?: ReactNode;
  centered?: boolean;
  edges?: Edge[];
  scrollViewRef?: Ref<ScrollViewInstance>;
  refreshing?: boolean;
  onRefresh?: () => void;
  style?: StyleProp<ViewStyle>;
};

export default function AppScreen({
  children,
  footer,
  centered = false,
  edges = ["bottom"],
  scrollViewRef,
  refreshing,
  onRefresh,
  style,
}: TAppScreenProps) {
  return (
    <SafeAreaView style={styles.safeArea} edges={edges}>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={75}
      >
        <AppView style={styles.container}>
          <ScrollView
            ref={scrollViewRef}
            style={styles.scrollView}
            alwaysBounceVertical={onRefresh !== undefined}
            refreshControl={
              onRefresh
                ? <RefreshControl
                    refreshing={refreshing ?? false}
                    onRefresh={onRefresh}
                  />
                : undefined
            }
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={[
              styles.content,
              centered && styles.centered,
              style,
            ]}
          >
            {children}
          </ScrollView>
          {footer}
        </AppView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollView: { flex: 1 },
  safeArea: { flex: 1 },
  content: {
    flexGrow: 1,
    width: "100%",
    maxWidth: MaxContentWidth,
    alignSelf: "center",
    padding: Spacing.four,
    paddingBottom: Spacing.eight,
    gap: Spacing.three,
  },
  centered: { justifyContent: "center" },
});
