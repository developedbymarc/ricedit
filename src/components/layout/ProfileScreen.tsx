import { router } from "expo-router";
import { useState } from "react";
import { Alert, StyleSheet, View } from "react-native";

import AppToast from "@/components/ui/feedback/AppToast";
import AppChipSelect from "@/components/ui/form/AppChipSelect";
import AppScreen from "@/components/layout/AppScreen";
import SetupCard from "@/components/layout/SetupCard";
import AppButton from "@/components/ui/general/AppButton";
import AppDivider from "@/components/ui/general/AppDivider";
import AppText from "@/components/ui/general/AppText";
import { Spacing } from "@/constants/theme";
import { useAppStatus } from "@/context/AppStatusContext";
import { useAuth } from "@/context/AuthContext";
import { useAppData } from "@/context/AppDataContext";
import { useQueue } from "@/context/QueueContext";
import { useSetups } from "@/context/SetupsContext";
import { QUEUE_STATUSES } from "@/data/options";
import type { TQueueStatus, TSetup } from "@/data/types";

const SECTIONS = ["My setups", "Try Later"] as const;
type TSection = (typeof SECTIONS)[number];
const QUEUE_STATUS_FILTERS = ["Any", ...QUEUE_STATUSES] as const;
type TQueueStatusFilter = "Any" | TQueueStatus;

type TProfileScreenProps = {
  userId?: string;
};

export default function ProfileScreen({ userId }: TProfileScreenProps) {
  const { user: currentUser, getUserName, logout } = useAuth();
  const { data } = useAppData();
  const { setups } = useSetups();
  const { queuedSetups } = useQueue();
  const { resetDemoData, saveError, dismissSaveError } = useAppStatus();
  const [section, setSection] = useState<TSection>("My setups");
  const [queueStatusFilter, setQueueStatusFilter] =
    useState<TQueueStatusFilter>("Any");

  const profileUser = userId
    ? data.users.find((item) => item.id === userId) ?? null
    : currentUser;
  const isOwnProfile =
    profileUser !== null && currentUser?.id === profileUser.id;

  if (profileUser === null) {
    return (
      <AppScreen centered>
        <AppToast
          title="Profile not found"
          message="This user may no longer be available."
          actions={[
            {
              actionContent: { text: "Back to feed" },
              onAction: () => router.replace("/feed"),
            },
          ]}
        />
      </AppScreen>
    );
  }

  const profileSetups = setups.filter(
    (item) => item.ownerId === profileUser.id,
  );
  const queuedSetupGroups = QUEUE_STATUSES.map((status) => ({
    status,
    setups: queuedSetups.filter(
      (item) =>
        item.status === status &&
        (queueStatusFilter === "Any" || item.status === queueStatusFilter),
    ),
  })).filter((group) => group.setups.length > 0);

  const openSetup = (setup: TSetup) => {
    router.push({ pathname: "/setup/[id]", params: { id: setup.id } });
  };

  const handleLogout = () => {
    logout({ onSuccess: () => router.replace("/") });
  };

  const handleReset = () => {
    resetDemoData({ onSuccess: () => router.replace("/") });
  };

  const confirmReset = () => {
    Alert.alert(
      "Reset demo data?",
      "This restores the mock data, signs you out and shows the walkthrough again.",
      [
        { text: "Cancel", style: "cancel" },
        { text: "Reset", style: "destructive", onPress: handleReset },
      ],
    );
  };

  return (
    <AppScreen edges={[]}>
      {isOwnProfile && saveError.length > 0 ? (
        <AppToast
          isError
          title="Could not save changes"
          message={saveError[0]}
          actions={[
            {
              actionContent: {
                text: "Dismiss",
                icon: "close-outline",
              },
              onAction: dismissSaveError,
            },
          ]}
        />
      ) : null}

      <AppText type="subtitle">{profileUser.userName}</AppText>
      {isOwnProfile && (
        <AppText themeColor="textSecondary">{profileUser.email}</AppText>
      )}
      {profileUser.bio ? <AppText>{profileUser.bio}</AppText> : null}

      {isOwnProfile && <AppDivider />}

      {isOwnProfile && (
        <>
          <AppButton
            variant="secondary"
            content={{ text: "Edit profile" }}
            onPress={() => router.push("/edit-profile")}
          />
          <AppButton
            variant="secondary"
            content={{ text: "Reset password" }}
            onPress={() => router.push("/change-password")}
          />
          <AppButton
            variant="danger"
            content={{ text: "Log out" }}
            onPress={handleLogout}
          />
        </>
      )}

      <AppDivider />

      {isOwnProfile && (
        <AppChipSelect
          options={SECTIONS}
          selected={section}
          onChange={setSection}
        />
      )}


      {isOwnProfile && section === "Try Later" ? (
        queuedSetups.length === 0 ? (
          <AppToast
            title="Your Try Later queue is empty"
            message="Save setups from the feed to try them when you are at your desktop."
            actions={[
              {
                actionContent: {
                  text: "Browse the feed",
                  icon: "arrow-forward-outline",
                },
                onAction: () => router.navigate("/feed"),
              },
            ]}
          />
        ) : (
          <>
            <AppChipSelect
              label="Filter by status"
              options={QUEUE_STATUS_FILTERS}
              selected={queueStatusFilter}
              onChange={setQueueStatusFilter}
            />
            {queuedSetupGroups.length === 0 ? (
              <AppText type="small" themeColor="textSecondary">
                No setups in this status.
              </AppText>
            ) : (
              queuedSetupGroups.map((group, index) => (
                <View key={group.status} style={styles.queueGroup}>
                  {index > 0 && <AppDivider />}
                  <AppText type="sectionTitle">{group.status}</AppText>
                  {group.setups.map((item) => (
                    <SetupCard
                      key={item.setup.id}
                      setup={item.setup}
                      ownerName={getUserName(item.setup.ownerId)}
                      onOpen={openSetup}
                    />
                  ))}
                </View>
              ))
            )}
          </>
        )
      ) : null}

      {(!isOwnProfile || section === "My setups") &&
        profileSetups.length === 0 ? (
          isOwnProfile ? (
            <AppToast
              title="You have not posted a setup yet"
              message="Share your desktop with the community."
              actions={[
                {
                  actionContent: {
                    text: "Create setup",
                    icon: "add-outline",
                  },
                  onAction: () => router.push("/setup-form"),
                },
              ]}
            />
          ) : (
            <AppText type="small" themeColor="textSecondary">
              This user has not posted any setups yet.
            </AppText>
          )
        ) : null}

      {(!isOwnProfile || section === "My setups")
        ? profileSetups.map((setup) => (
            <SetupCard
              key={setup.id}
              setup={setup}
              ownerName={profileUser.userName}
              onOpen={openSetup}
            />
          ))
        : null}

      {isOwnProfile ? (
        <AppButton
          variant="secondary"
          content={{ text: "Reset demo data (testing)" }}
          onPress={confirmReset}
        />
      ) : null}
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  queueGroup: {
    gap: Spacing.three,
  },
});
