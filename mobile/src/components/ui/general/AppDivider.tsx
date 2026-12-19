import { StyleSheet, View } from "react-native";

import { useTheme } from "@/hooks/useTheme";

export default function AppDivider() {
  const theme = useTheme();

  return <View style={[styles.divider, { borderBottomColor: theme.border }]} />;
}

const styles = StyleSheet.create({
  divider: {
    width: "100%",
    borderBottomWidth: 1,
  },
});
