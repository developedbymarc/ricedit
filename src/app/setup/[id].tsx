import { router, useLocalSearchParams } from "expo-router";
import { openBrowserAsync } from "expo-web-browser";
import { Alert, Image, StyleSheet, View } from "react-native";

import AppToast from "@/components/ui/feedback/AppToast";
import AppChipSelect from "@/components/ui/form/AppChipSelect";
import AppScreen from "@/components/layout/AppScreen";
import ReportForm from "@/components/layout/ReportForm";
import ReportItem from "@/components/layout/ReportItem";
import AppButton from "@/components/ui/general/AppButton";
import AppText from "@/components/ui/general/AppText";
import AppView from "@/components/ui/general/AppView";
import { Radius, Spacing } from "@/constants/theme";
import { useAuth } from "@/context/AuthContext";
import { useQueue } from "@/context/QueueContext";
import { useReports } from "@/context/ReportsContext";
import { useSetups } from "@/context/SetupsContext";
import { QUEUE_STATUSES } from "@/data/options";
import type { TReportValues } from "@/data/schemas";
import type { TDistro, TQueueStatus, TVerdict } from "@/data/types";
import { goBack } from "@/lib/utils/navigation";
import { summarizeReports } from "@/lib/api/setup";

export default function SetupDetailsScreen() {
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
                order: ["text", "icon"],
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
  const hasReported =
    user !== null && reports.some((report) => report.userId === user.id);

  async function openRepo() {
    try {
      await openBrowserAsync(repoUrl);
    } catch {
      Alert.alert("Could not open the repo link.");
    }
  }

  function openEditForm() {
    router.push({ pathname: "/setup-form", params: { id: setupId } });
  }

  function handleDelete() {
    goBack("/feed");
    deleteSetup(setupId);
  }

  function confirmDelete() {
    Alert.alert(
      "Delete setup?",
      "This also removes its reports and Try Later entries.",
      [
        { text: "Cancel", style: "cancel" },
        { text: "Delete", style: "destructive", onPress: handleDelete },
      ],
    );
  }

  function handleSaveToQueue() {
    saveToQueue(setupId, "to try");
  }

  function handleStatusChange(status: TQueueStatus) {
    changeQueueStatus(setupId, status);
  }

  function handleRemoveFromQueue() {
    removeFromQueue(setupId);
  }

  function handleReportSubmit(values: TReportValues) {
    addReport(setupId, values.distro as TDistro, values.verdict as TVerdict);
  }

  return (
    <AppScreen>
      <AppText type="subtitle">{setup.title}</AppText>
      <AppText type="small" themeColor="textSecondary">
        by {getUserName(setup.ownerId)}
      </AppText>
      <AppView themeColor="backgroundElement" style={styles.box}>
        {setup.thumbnailUrl ? <Image
          source={{ uri: setup.thumbnailUrl }}
          style={{
            width: "100%",
            aspectRatio: 16 / 9,
            borderRadius: Radius.medium,
          }}
        /> : <AppText>No image was provided</AppText>}
      </AppView>
      <AppView themeColor="backgroundElement" style={styles.box}>
        <AppText type="code">Distro: {setup.distro}</AppText>
        <AppText type="code">DE/WM: {setup.dewm}</AppText>
        <AppText type="code">Shell: {setup.shell}</AppText>
        <AppText type="code">Terminal: {setup.terminal}</AppText>
      </AppView>

      <AppText>{setup.description}</AppText>

      <AppButton
        content={{ text: "Open repo", order: ["text", "icon"] }}
        onPress={openRepo}
      />

      {isOwner ? (
        <View style={styles.section}>
          <AppButton
            variant="secondary"
            content={{ text: "Edit setup", order: ["text", "icon"] }}
            onPress={openEditForm}
          />
          <AppButton
            variant="danger"
            content={{ text: "Delete setup", order: ["text", "icon"] }}
            onPress={confirmDelete}
          />
        </View>
      ) : (
        <View style={styles.section}>
          <AppText style={styles.sectionTitle}>Try Later</AppText>
          {queueEntry === null ? (
            <AppButton
              content={{ text: "Save to Try Later", order: ["text", "icon"] }}
              onPress={handleSaveToQueue}
            />
          ) : (
            <>
              <AppChipSelect
                label="Status"
                options={QUEUE_STATUSES}
                selected={queueEntry.status}
                onChange={handleStatusChange}
              />
              <AppButton
                variant="secondary"
                content={{
                  text: "Remove from Try Later",
                  order: ["text", "icon"],
                }}
                onPress={handleRemoveFromQueue}
              />
            </>
          )}
        </View>
      )}

      <View style={styles.section}>
        <AppText style={styles.sectionTitle}>Compatibility reports</AppText>
        <AppText themeColor="textSecondary">
          {summarizeReports(reports)}
        </AppText>

        {reports.map((report) => (
          <ReportItem key={report.id} report={report} />
        ))}

        {isOwner === false && user !== null ? (
          <ReportForm
            defaultDistro={setup.distro}
            hasReported={hasReported}
            onSubmit={handleReportSubmit}
          />
        ) : null}
      </View>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  box: {
    padding: Spacing.three,
    borderRadius: Radius.medium,
    gap: Spacing.one,
  },
  section: { gap: Spacing.three, marginTop: Spacing.three },
  sectionTitle: { fontSize: 20, fontWeight: "700" },
});
