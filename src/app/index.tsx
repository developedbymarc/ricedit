import { router } from "expo-router";
import { useEffect } from "react";
import { Image, StyleSheet } from "react-native";

import AppToast from "@/components/ui/feedback/AppToast";
import AppLoader from "@/components/ui/feedback/AppLoader";
import AppScreen from "@/components/layout/AppScreen";
import AppButton from "@/components/ui/general/AppButton";
import AppText from "@/components/ui/general/AppText";
import { useAuth } from "@/context/AuthContext";
import { useAppStatus } from "@/context/AppStatusContext";

export default function WelcomeScreen() {
  const { isLoading, loadError, retryLoad } = useAppStatus();
  const { user, hasSeenWalkthrough } = useAuth();

  console.log(hasSeenWalkthrough);

  useEffect(() => {
    if (isLoading || loadError.length !== 0) return;

    if (hasSeenWalkthrough === false) {
      router.replace("/walkthrough");
    } else if (user !== null) {
      router.replace("/feed");
    }
  }, [isLoading, loadError, hasSeenWalkthrough, user]);

  // The splash screen covers the first load; this only shows on a retry.
  if (isLoading) return <AppLoader />;

  if (loadError.length !== 0) {
    return (
      <AppScreen centered edges={["top", "bottom"]}>
        <AppToast
          isError
          title="Could not load Ricedit"
          message={loadError[0]}
          actions={[
            {
              actionContent: {
                text: "Try again",
                icon: "reload-outline",
                order: ["text", "icon"],
              },
              onAction: retryLoad,
            },
          ]}
        />
      </AppScreen>
    );
  }

  // Redirecting (first run or already signed in): render nothing.
  if (hasSeenWalkthrough === false || user !== null) return null;

  return (
    <AppScreen centered edges={["top", "bottom"]}>
      <Image
        source={require("@/assets/images/ricedit-wave.png")}
        style={styles.mascot}
        resizeMode="contain"
        accessibilityLabel="Ricedit penguin mascot waving"
      />
      <AppText type="title" style={styles.centerText}>
        Ricedit
      </AppText>
      <AppText themeColor="textSecondary" style={styles.centerText}>
        Find Linux desktop setups on your phone. Try them later at your desk.
      </AppText>

      <AppButton
        content={{ text: "Sign in", order: ["text", "icon"] }}
        onPress={() => router.replace("/sign-in")}
      />
      <AppButton
        variant="secondary"
        content={{ text: "Create account", order: ["text", "icon"] }}
        onPress={() => router.replace("/sign-up")}
      />
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  mascot: { width: 200, height: 200, alignSelf: "center" },
  centerText: { textAlign: "center" },
});
