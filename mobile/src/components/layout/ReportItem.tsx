import { router } from "expo-router";
import { Radius, Spacing, ThemeColor } from "@/constants/theme";
import { TReport, TVerdict } from "@/data/types";
import AppView from "@/components/ui/general/AppView";
import AppText from "@/components/ui/general/AppText";
import { Pressable, StyleSheet, View } from "react-native";
import { useTheme } from "@/hooks/useTheme";
import { timeAgo } from "@/lib/utils/date";

const getVerdictColor = (verdict: TVerdict): ThemeColor => {
  switch (verdict) {
    case "worked":
      return "success";
    case "needed tweaks":
      return "warning";
    case "broke":
      return "danger";
    default:
      return "textSecondary";
  }
};

export type TReportItemProps = {
  report: TReport;
};

export default function ReportItem({ report }: TReportItemProps) {
  const theme = useTheme();
  const verdictColor = getVerdictColor(report.verdict);

  return (
    <AppView
      themeColor="backgroundElement"
      style={[styles.item, { borderColor: theme.border }]}
    >
      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
        <Pressable
          accessibilityRole="link"
          onPress={() =>
            router.push({
              pathname: "/profile/[id]",
              params: { id: report.userId },
            })
          }
        >
          <AppText
            type="defaultBold"
            themeColor="textSecondary"
            style={styles.authorName}
          >
            {report.userName}
          </AppText>
        </Pressable>
        <AppView
          style={[
            styles.verdictBadge,
            { borderColor: theme[verdictColor] },
          ]}
        >
          <AppText type="smallBold" themeColor={verdictColor}>
            {report.verdict}
          </AppText>
        </AppView>
      </View>
      <AppText type="small" themeColor="textSecondary">
        Tested on {report.distro}, {timeAgo(new Date(report.createdAt))}
      </AppText>
      {report.note.length > 0 && (
        <AppText type="small">{report.note}</AppText>
      )}
    </AppView>
  );
}

const styles = StyleSheet.create({
  item: {
    padding: Spacing.three,
    borderRadius: Radius.medium,
    borderWidth: 1,
    gap: Spacing.two,
  },
  authorName: { textDecorationLine: "underline" },
  verdictBadge: {
    alignSelf: "flex-start",
    paddingVertical: Spacing.half,
    paddingHorizontal: Spacing.two,
    borderRadius: Radius.full,
    borderWidth: 1,
  },
});
