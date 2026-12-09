import { router } from "expo-router";
import { useState } from "react";
import { Image, StyleSheet, View } from "react-native";

import AppScreen from "@/components/layout/AppScreen";
import AppButton from "@/components/ui/general/AppButton";
import AppText from "@/components/ui/general/AppText";
import { Spacing } from "@/constants/theme";
import { useAuth } from "@/context/AuthContext";
import { useTheme } from "@/hooks/useTheme";

type Slide = { title: string, text: string };

const slides: Slide[] = [
  {
    title: "Welcome to Ricedit!",
    text: "Let's walk you through the main stuff.",
  },
  {
    title: "Discover setups",
    text: "Browse Linux desktop setups and filter by distro, DE/WM and shell.",
  },
  {
    title: "Save for later",
    text: "Queue setups on your phone, then apply them when you are at your desktop.",
  },
  {
    title: "Share what works",
    text: "Leave a worked / needed tweaks / broke report so others know what to expect.",
  },
];

export default function WalkthroughScreen() {
  const { markWalkthroughSeen } = useAuth();
  const theme = useTheme();
  const [index, setIndex] = useState(0);

  const slide = slides[index];
  const isLastSlide = index === slides.length - 1;

  const finish = () => {
    markWalkthroughSeen({ onSuccess: () => router.replace("/") });
  }

  const next = () => {
    if (isLastSlide) {
      finish();
    } else {
      setIndex(index + 1);
    }
  }

  return (
    <AppScreen centered edges={["top", "bottom"]}>
      <Image
        source={require("@/assets/images/ricedit-wave.png")}
        style={styles.mascot}
        resizeMode="contain"
        accessibilityLabel="Ricedit penguin mascot waving"
      />
      <AppText type="subtitle" style={styles.centerText}>
        {slide.title}
      </AppText>
      <AppText themeColor="textSecondary" style={styles.centerText}>
        {slide.text}
      </AppText>

      <View style={styles.dots}>
        {slides.map((item, dotIndex) => (
          <View
            key={item.title}
            style={[
              styles.dot,
              {
                backgroundColor:
                  dotIndex === index ? theme.accent : theme.border,
              },
            ]}
          />
        ))}
      </View>

      <AppButton
        content={
          isLastSlide
            ? {
                text: "Get started",
              }
            : {
                text: "Next",
                icon: "arrow-forward-outline",
              }
        }
        onPress={next}
      />
      {!isLastSlide && (
        <AppButton
          variant="secondary"
          content={{
            text: "Skip",
            icon: "arrow-forward-outline",
          }}
          onPress={finish}
        />
      )}
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  mascot: { width: 200, height: 200, alignSelf: "center" },
  centerText: { textAlign: "center" },
  dots: {
    flexDirection: "row",
    justifyContent: "center",
    gap: Spacing.two,
    marginVertical: Spacing.four,
  },
  dot: { width: 10, height: 10, borderRadius: 5 },
});
