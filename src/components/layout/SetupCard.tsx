import { TSetup } from "@/data/types";
import { useTheme } from "@/hooks/useTheme";
import { Image, Pressable, StyleSheet, View } from "react-native";
import AppView from "@/components/ui/general/AppView";
import { Radius, Spacing, Typography } from "@/constants/theme";
import AppText from "@/components/ui/general/AppText";

export type TSetupCardProps = {
  setup: TSetup;
  ownerName: string;
  onOpen: (setup: TSetup) => void;
};

export default function SetupCard({ setup, ownerName, onOpen }: TSetupCardProps) {
  const theme = useTheme();

  return (
    <Pressable onPress={() => { onOpen(setup) }} accessibilityRole="button">
      <AppView themeColor="backgroundElement" style={[
        styles.card,
        { borderColor: theme.border }
      ]}>
        {/* HEADER */}
        <View style={styles.header}>
          <AppText style={styles.title}>{setup.title}</AppText>
          <AppText type="small" themeColor="textSecondary">
            by {ownerName}
          </AppText>
        </View>
        {/* SETUP INFO */}
        <AppText type="code" themeColor="textSecondary">
          { [setup.distro, setup.dewm, setup.shell, setup.terminal].join(" / ")}
        </AppText>
        {/* THUMBNAIL */}
        <Image
          source={{ uri: setup.thumbnailUrl }}
          style={styles.thumbnail}
          resizeMode="cover"
        />
        <AppText type="small" numberOfLines={2}>
          {setup.description}
        </AppText>
      </AppView>
    </Pressable>
  )
}

const cardPadding = Spacing.three

const styles = StyleSheet.create({
  card: {
    padding: cardPadding,
    borderRadius: Radius.small + cardPadding,
    borderWidth: 1,
    gap: Spacing.two,
  },
  thumbnail: {
    minWidth: "100%",
    aspectRatio: 16 / 9,
    borderRadius: Radius.small,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center"
  },
  title: {
    flex: 1,
    ...Typography.cardTitle,
  }
})
