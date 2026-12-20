import { router } from "expo-router";
import { TSetup } from "@/data/types";
import { useTheme } from "@/hooks/useTheme";
import { Image, Pressable, StyleSheet, View } from "react-native";
import AppView from "@/components/ui/general/AppView";
import { Radius, Spacing, Typography } from "@/constants/theme";
import AppText from "@/components/ui/general/AppText";
import { useReports } from "@/context/ReportsContext";
import { useAppData } from "@/context/AppDataContext";

export type TSetupCardProps = {
  setup: TSetup;
  ownerName: string;
  onOpen: (setup: TSetup) => void;
};

export default function SetupCard({ setup, ownerName, onOpen }: TSetupCardProps) {
  const theme = useTheme();
  const { getReportsForSetup } = useReports();
  const { data } = useAppData();
  const reports = getReportsForSetup(setup.id);
  const reportSummary = data.options.verdicts.map((verdict) => ({
    verdict,
    count: reports.filter((report) => report.verdict === verdict).length,
    color:
      verdict === "worked"
        ? "success"
        : verdict === "needed tweaks"
          ? "warning"
          : verdict === "broke"
            ? "danger"
            : "textSecondary",
  } as const));

  return (
    <Pressable onPress={() => { onOpen(setup) }} accessibilityRole="button">
      <AppView themeColor="backgroundElement" style={[
        styles.card,
        { borderColor: theme.border }
      ]}>
        {/* HEADER */}
        <View style={styles.header}>
          <AppText style={styles.title}>{setup.title}</AppText>
          <View style={styles.author}>
            <AppText type="small" themeColor="textSecondary">
              by{" "}
            </AppText>
            <Pressable
              accessibilityRole="link"
              onPress={(event) => {
                event.stopPropagation();
                router.push({
                  pathname: "/profile/[id]",
                  params: { id: setup.ownerId },
                });
              }}
            >
              <AppText
                type="smallBold"
                themeColor="textSecondary"
                style={styles.authorName}
              >
                {ownerName}
              </AppText>
            </Pressable>
          </View>
        </View>
        {/* SETUP INFO */}
        <AppText type="code" themeColor="textSecondary">
          { [setup.distro, setup.dewm, setup.shell, setup.terminal].join(" / ")}
        </AppText>
        {/* THUMBNAIL */}
        {setup.thumbnailUrl ? (
          <Image
            source={{ uri: setup.thumbnailUrl }}
            style={styles.thumbnail}
            resizeMode="cover"
          />
        ) : (
          <View style={[styles.thumbnail, styles.thumbnailPlaceholder]}>
            <AppText type="small" themeColor="textSecondary">
              No thumbnail
            </AppText>
          </View>
        )}
        {reports.length === 0 ? (
          <AppText type="small" themeColor="textSecondary">
            No compatibility reports yet
          </AppText>
        ) : (
          <View style={styles.reportSummary}>
            {reportSummary.map(({ verdict, count, color }) => (
              <AppText key={verdict} type="smallBold" themeColor={color}>
                {verdict}: {count}
              </AppText>
            ))}
          </View>
        )}
      </AppView>
    </Pressable>
  )
}

const cardPadding = Spacing.two;
const cardRadius = Radius.medium;

const styles = StyleSheet.create({
  card: {
    padding: cardPadding,
    borderRadius: cardRadius,
    borderWidth: 1,
    gap: Spacing.two,
  },
  thumbnail: {
    minWidth: "100%",
    aspectRatio: 16 / 9,
    borderRadius: cardRadius - cardPadding,
  },
  thumbnailPlaceholder: {
    alignItems: "center",
    justifyContent: "center",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center"
  },
  author: {
    flexDirection: "row",
    alignItems: "baseline",
  },
  authorName: { textDecorationLine: "underline" },
  reportSummary: {
    flexDirection: "row",
    flexWrap: "wrap",
    columnGap: Spacing.two,
    rowGap: Spacing.half,
  },
  title: {
    flex: 1,
    ...Typography.cardTitle,
  }
})
