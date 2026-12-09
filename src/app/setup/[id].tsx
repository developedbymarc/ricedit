import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Alert, Image, Pressable, StyleSheet, View } from "react-native";

import AppToast from "@/components/ui/feedback/AppToast";
import AppChipSelect from "@/components/ui/form/AppChipSelect";
import AppScreen from "@/components/layout/AppScreen";
import ReportForm from "@/components/layout/ReportForm";
import ReportItem from "@/components/layout/ReportItem";
import AppCollapsible from "@/components/ui/general/AppCollapsible";
import AppButton from "@/components/ui/general/AppButton";
import AppDivider from "@/components/ui/general/AppDivider";
import AppExternalLink from "@/components/ui/general/AppExternalLink";
import AppText from "@/components/ui/general/AppText";
import AppView from "@/components/ui/general/AppView";
import { Radius, Spacing, ThemeColor, Typography } from "@/constants/theme";
import { useTheme } from "@/hooks/useTheme";
import { useAuth } from "@/context/AuthContext";
import { useQueue } from "@/context/QueueContext";
import { useReports } from "@/context/ReportsContext";
import { useSetups } from "@/context/SetupsContext";
import { DISTRO_FILTERS, QUEUE_STATUSES, VERDICTS } from "@/data/options";
import type { TReportValues } from "@/data/schemas";
import type {
  TDistro,
  TDistroFilter,
  TQueueStatus,
  TVerdict,
} from "@/data/types";
import { goBack } from "@/lib/utils/navigation";

const REPORT_VERDICT_FILTERS = ["Any", ...VERDICTS] as const;
type TReportVerdictFilter = (typeof REPORT_VERDICT_FILTERS)[number];

export default function SetupDetailsScreen() {
  const theme = useTheme();
  const [reportsExpanded, setReportsExpanded] = useState(false);
  const [reportDistro, setReportDistro] = useState<TDistroFilter>("Any");
  const [reportVerdict, setReportVerdict] =
    useState<TReportVerdictFilter>("Any");
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user, getUserName } = useAuth();
  const { setups, deleteSetup } = useSetups();
  const { getQueueEntry, saveToQueue, changeQueueStatus, removeFromQueue } =
    useQueue();
  const { getReportsForSetup, addReport } = useReports();

  const setup = setups.find((item) => item.id === id);

  // Deleted, or a bad id: show a message instead of crashing.
  if (setup === undefined) {
    return (
      <AppScreen centered>
        <AppToast
          title="Setup not found"
          message="It may have been deleted."
          actions={[
            {
              actionContent: {
                text: "Back to feed",
              },
              onAction: () => goBack("/feed"),
            },
          ]}
        />
      </AppScreen>
    );
  }

  const setupId = setup.id;
  const repoUrl = setup.repoUrl;

  const isOwner = user !== null && setup.ownerId === user.id;
  const queueEntry = getQueueEntry(setupId);
  const reports = getReportsForSetup(setupId);
  const filteredReports = reports.filter(
    (report) =>
      (reportDistro === "Any" || report.distro === reportDistro) &&
      (reportVerdict === "Any" || report.verdict === reportVerdict),
  );
  const reportCounts: Record<TVerdict, number> = {
    worked: reports.filter((report) => report.verdict === "worked").length,
    "needed tweaks": reports.filter(
      (report) => report.verdict === "needed tweaks",
    ).length,
    broke: reports.filter((report) => report.verdict === "broke").length,
  };
  const hasReported =
    user !== null && reports.some((report) => report.userId === user.id);

  const openEditForm = () => {
    router.push({ pathname: "/setup-form", params: { id: setupId } });
  };

  const handleDelete = () => {
    goBack("/feed");
    deleteSetup(setupId);
  };

  const confirmDelete = () => {
    Alert.alert(
      "Delete setup?",
      "This also removes its reports and Try Later entries.",
      [
        { text: "Cancel", style: "cancel" },
        { text: "Delete", style: "destructive", onPress: handleDelete },
      ],
    );
  };

  const handleSaveToQueue = () => {
    saveToQueue(setupId, "to try");
  };

  const handleStatusChange = (status: TQueueStatus) => {
    changeQueueStatus(setupId, status);
  };

  const handleRemoveFromQueue = () => {
    removeFromQueue(setupId);
  };

  const handleReportSubmit = (values: TReportValues) => {
    addReport(
      setupId,
      values.distro as TDistro,
      values.verdict as TVerdict,
      values.note,
    );
  };

  return (
    <AppScreen>
      <View style={styles.postHeader}>
        <AppText type="subtitle">{setup.title}</AppText>
        <View style={styles.authorRow}>
          <AppText type="small" themeColor="textSecondary">by </AppText>
          <Pressable
            accessibilityRole="link"
            onPress={() =>
              router.push({
                pathname: "/profile/[id]",
                params: { id: setup.ownerId },
              })
            }
          >
            <AppText
              type="smallBold"
              themeColor="textSecondary"
              style={styles.authorName}
            >
              {getUserName(setup.ownerId)}
            </AppText>
          </Pressable>
        </View>
      </View>

      <AppView
        themeColor="backgroundElement"
        style={[styles.detailsCard, { borderColor: theme.border }]}
      >
        {setup.thumbnailUrl ? (
          <Image
            source={{ uri: setup.thumbnailUrl }}
            style={styles.thumbnail}
            resizeMode="cover"
          />
        ) : (
          <View style={styles.noImage}>
            <AppText type="small" themeColor="textSecondary">
              No image was provided
            </AppText>
          </View>
        )}
        <View style={styles.specs}>
          {[
            ["Distro", setup.distro],
            ["DE / WM", setup.dewm],
            ["Shell", setup.shell],
            ["Terminal", setup.terminal],
          ].map(([label, value]) => (
            <View
              key={label}
              style={[styles.specRow, { borderBottomColor: theme.border }]}
            >
              <AppText type="small" themeColor="textSecondary">
                {label}
              </AppText>
              <AppText type="smallBold">{value}</AppText>
            </View>
          ))}
        </View>
      </AppView>

      <AppView
        themeColor="backgroundElement"
        style={[styles.descriptionCard, { borderColor: theme.border }]}
      >
        <AppText type="small">{setup.description}</AppText>
      </AppView>

      <AppDivider />

      <View style={styles.section}>
        <View style={styles.sectionHeading}>
          <AppText style={styles.sectionTitle}>Compatibility reports</AppText>
          <AppText type="small" themeColor="textSecondary">
            {reports.length} {reports.length === 1 ? "report" : "reports"}
          </AppText>
        </View>

        <View style={styles.reportSummary}>
          {Object.keys(reportCounts).map((report) => {
            const type: TVerdict = report as TVerdict;
            const color: ThemeColor = (() => {
              switch (type) {
                case "worked":
                  return "success";
                case "needed tweaks":
                  return "warning";
                case "broke":
                  return "danger";
              }
            })();

            return (
              <AppView
                themeColor="backgroundElement"
                style={[styles.summaryItem, { borderColor: theme.border }]}
                key={report}
              >
                <AppText type="smallBold" themeColor={color}>
                  {report}
                </AppText>
                <AppText type="cardTitle" themeColor={color}>
                  {reportCounts[report as TVerdict]}
                </AppText>
              </AppView>
            );
          })}
        </View>

        {reports.length === 0 ? (
          <AppText type="small" themeColor="textSecondary">
            No compatibility reports yet.
          </AppText>
        ) : (
          <AppCollapsible
            expanded={reportsExpanded}
            onExpandedChange={setReportsExpanded}
            showLabel={`Show reports (${reports.length})`}
            hideLabel="Hide reports"
          >
            <AppChipSelect
              label="Filter by distro"
              options={DISTRO_FILTERS}
              selected={reportDistro}
              onChange={setReportDistro}
            />
            <AppChipSelect
              label="Filter by verdict"
              options={REPORT_VERDICT_FILTERS}
              selected={reportVerdict}
              onChange={setReportVerdict}
            />
            {filteredReports.length === 0 ? (
              <AppText type="small" themeColor="textSecondary">
                No reports match these filters.
              </AppText>
            ) : (
              <View style={styles.reportList}>
                {filteredReports.map((report) => (
                  <ReportItem key={report.id} report={report} />
                ))}
              </View>
            )}
          </AppCollapsible>
        )}
      </View>

      <AppDivider />

      <AppView
        themeColor="backgroundElement"
        style={[styles.tryCard, { borderColor: theme.border }]}
      >
        <AppText style={styles.sectionTitle}>Give it a try</AppText>
        <View style={styles.repoLink}>
          <AppText type="default" themeColor="textSecondary">
            Find the setup instructions in the
          </AppText>
          <AppExternalLink href={repoUrl}>
            <AppText type="defaultBold" themeColor="accent">
              repository
            </AppText>
          </AppExternalLink>
          <AppText type="small" themeColor="textSecondary">
            .
          </AppText>
        </View>

        {isOwner ? (
          <View style={styles.actions}>
            <AppButton
              variant="secondary"
              content={{ text: "Edit setup" }}
              onPress={openEditForm}
            />
            <AppButton
              variant="danger"
              content={{ text: "Delete setup" }}
              onPress={confirmDelete}
            />
          </View>
        ) : (
          <View style={styles.actions}>
            {queueEntry === null ? (
              <AppButton
                content={{ text: "Save to Try Later" }}
                onPress={handleSaveToQueue}
              />
            ) : (
              <>
                <AppChipSelect
                  label="Try Later status"
                  options={QUEUE_STATUSES}
                  selected={queueEntry.status}
                  onChange={handleStatusChange}
                />
                <AppButton
                  variant="secondary"
                  content={{ text: "Remove from Try Later" }}
                  onPress={handleRemoveFromQueue}
                />
              </>
            )}
          </View>
        )}
      </AppView>

      {isOwner === false && user !== null ? (
        <>
          <AppDivider />
          <View style={styles.section}>
            <AppText style={styles.sectionTitle}>
              {hasReported ? "Update your report" : "Tried it? Share a report"}
            </AppText>
            <ReportForm
              defaultDistro={setup.distro}
              hasReported={hasReported}
              onSubmit={handleReportSubmit}
            />
          </View>
        </>
      ) : null}
    </AppScreen>
  );
}

const cardRadius = Radius.medium;
const detailsCardPadding = Spacing.two;

const styles = StyleSheet.create({
  postHeader: {
    gap: Spacing.one,
  },
  authorRow: {
    flexDirection: "row",
    alignItems: "baseline",
  },
  authorName: { textDecorationLine: "underline" },
  detailsCard: {
    padding: detailsCardPadding,
    borderRadius: cardRadius,
    borderWidth: 1,
    gap: Spacing.three,
  },
  thumbnail: {
    width: "100%",
    aspectRatio: 16 / 9,
    borderRadius: cardRadius - detailsCardPadding,
  },
  noImage: {
    minHeight: 140,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: cardRadius - detailsCardPadding,
  },
  specs: { gap: Spacing.two },
  specRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: Spacing.one,
    borderBottomWidth: 1,
  },
  descriptionCard: {
    padding: Spacing.three,
    borderRadius: Radius.medium,
    borderWidth: 1,
  },
  section: { gap: Spacing.three, marginTop: Spacing.two },
  sectionHeading: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "baseline",
    gap: Spacing.two,
  },
  sectionTitle: Typography.sectionTitle,
  reportSummary: {
    flexDirection: "row",
    gap: Spacing.two,
  },
  summaryItem: {
    flex: 1,
    alignItems: "center",
    paddingVertical: Spacing.two,
    paddingHorizontal: Spacing.one,
    borderRadius: Radius.medium,
    borderWidth: 1,
    gap: Spacing.half,
  },
  reportList: { gap: Spacing.two },
  tryCard: {
    padding: Spacing.three,
    borderRadius: Radius.medium,
    borderWidth: 1,
    gap: Spacing.three,
  },
  repoLink: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "baseline",
    gap: Spacing.one,
  },
  actions: { gap: Spacing.two },
});
