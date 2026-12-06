import { type Href, Link } from "expo-router";
import {
  openBrowserAsync,
  WebBrowserPresentationStyle,
} from "expo-web-browser";
import { type ComponentProps, type ReactNode } from "react";
import {
  Alert,
  Platform,
  Pressable,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from "react-native";
import { Ionicons } from "@react-native-vector-icons/ionicons";

import { Radius, Spacing, Typography } from "@/constants/theme";
import { useTheme } from "@/hooks/useTheme";

type TAppExternalLinkProps = Omit<
  ComponentProps<typeof Link>,
  "href" | "children" | "style" | "onPress" | "asChild" | "target"
> & {
  href: string;
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
};

export default function AppExternalLink({
  href,
  children,
  style,
  ...linkProps
}: TAppExternalLinkProps) {
  const theme = useTheme();

  return (
    <Link
      asChild
      target="_blank"
      {...linkProps}
      href={href as Href}
      onPress={async (event) => {
        if (Platform.OS !== "web") {
          event.preventDefault();
          try {
            Alert.alert("Opening external link...", href, [
              {
                text: "Cancel",
                style: "cancel",
              },
              {
                text: "Open",
                onPress: async () => {
                  await openBrowserAsync(href, {
                    presentationStyle: WebBrowserPresentationStyle.CURRENT_CONTEXT,
                  });
                },
              },
            ]);
          } catch {
            Alert.alert("Could not open the external link.");
          }
        }
      }}
    >
      <Pressable
        accessibilityRole="link"
        accessibilityHint="Opens an external link"
        style={({ pressed }) => [
          styles.link,
          {
            backgroundColor: theme.backgroundElement,
            borderColor: theme.border,
          },
          pressed && styles.pressed,
          style,
        ]}
      >
        <View style={styles.content}>
          {children}
          <Ionicons name="open-outline" size={18} color={theme.accent} />
        </View>
      </Pressable>
    </Link>
  );
}

const styles = StyleSheet.create({
  link: {
    minHeight: 48,
    paddingHorizontal: Spacing.four,
    borderRadius: Radius.medium,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  content: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.one,
  },
  pressed: { opacity: 0.8 },
});
