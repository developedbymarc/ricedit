import { router } from "expo-router";
import { Fragment, useState } from "react";
import { Alert } from "react-native";

import AppToast from "@/components/ui/feedback/AppToast";
import AppChipSelect from "@/components/ui/form/AppChipSelect";
import AppScreen from "@/components/layout/AppScreen";
import SetupCard from "@/components/layout/SetupCard";
import AppButton from "@/components/ui/general/AppButton";
import AppText from "@/components/ui/general/AppText";
import { useAuth } from "@/context/AuthContext";
import { useAppStatus } from "@/context/AppStatusContext";
import { useQueue } from "@/context/QueueContext";
import { useSetups } from "@/context/SetupsContext";
import type { TSetup } from "@/data/types";

const SECTIONS = ["My setups", "Try Later"] as const;
type TSection = (typeof SECTIONS)[number];

export default function ProfileScreen() {
  const { user, getUserName, logout } = useAuth();
  const { setups } = useSetups();
  const { queuedSetups } = useQueue();
  const { resetDemoData, saveError, dismissSaveError } = useAppStatus();
  const [section, setSection] = useState<TSection>("My setups");

  // simple type guard, since the tabs layout already handles the auth guard
  if (user === null) return null;

  const mySetups = setups.filter((item) => item.ownerId === user.id);

  const openSetup = (setup: TSetup) => {
    router.push({ pathname: "/setup/[id]", params: { id: setup.id } });
  }

  const handleLogout = () => {
    logout({ onSuccess: () => router.replace("/") });
  }

  const handleReset = () => {
    resetDemoData({ onSuccess: () => router.replace("/") });
  }

  const confirmReset = () => {
    Alert.alert(
      "Reset demo data?",
      "This restores the mock data, signs you out and shows the walkthrough again.",
      [
        { text: "Cancel", style: "cancel" },
        { text: "Reset", style: "destructive", onPress: handleReset },
      ],
    );
  }

  return (
    <AppScreen edges={[]}>
      {saveError.length > 0 ? (
        <AppToast
          isError
          title="Could not save changes"
          message={saveError[0]}
          actions={[
            {
              actionContent: {
                text: "Dismiss",
                icon: "close-outline",
                order: ["text", "icon"],
              },
              onAction: dismissSaveError,
            },
          ]}
        />
      ) : null}

      <AppText type="subtitle">{user.userName}</AppText>
      <AppText themeColor="textSecondary">{user.email}</AppText>
      {user.bio && <AppText>{user.bio}</AppText>}

      <AppButton
        variant="secondary"
        content={{ text: "Edit profile", order: ["text", "icon"] }}
        onPress={() => router.push("/edit-profile")}
      />
      <AppButton
        variant="secondary"
        content={{ text: "Reset password", order: ["text", "icon"] }}
        onPress={() => router.push("/change-password")}
      />
      <AppButton
        variant="danger"
        content={{ text: "Log out", order: ["text", "icon"] }}
        onPress={handleLogout}
      />

      <AppChipSelect
        options={SECTIONS}
        selected={section}
        onChange={setSection}
      />

      {section === "My setups" && mySetups.length === 0 ? (
        <AppToast
          title="You have not posted a setup yet"
          message="Share your desktop with the community."
          actions={[
            {
              actionContent: {
                text: "Create setup",
                icon: "add-outline",
                order: ["text", "icon"],
              },
              onAction: () => router.push("/setup-form"),
            },
          ]}
        />
      ) : null}
      {section === "My setups"
        ? mySetups.map((setup) => (
            <SetupCard
              key={setup.id}
              setup={setup}
              ownerName={user.userName}
              onOpen={openSetup}
            />
          ))
        : null}

      {section === "Try Later" && queuedSetups.length === 0 ? (
        <AppToast
          title="Your Try Later queue is empty"
          message="Save setups from the feed to try them when you are at your desktop."
          actions={[
            {
              actionContent: {
                text: "Browse the feed",
                icon: "arrow-forward-outline",
                order: ["text", "icon"],
              },
              onAction: () => router.navigate("/feed"),
            },
          ]}
        />
      ) : null}
      {section === "Try Later"
        ? queuedSetups.map((item) => (
            <Fragment key={item.setup.id}>
              <AppText type="small" themeColor="accent">
                Try Later status: {item.status}
              </AppText>
              <SetupCard
                setup={item.setup}
                ownerName={getUserName(item.setup.ownerId)}
                onOpen={openSetup}
              />
            </Fragment>
          ))
        : null}

      <AppButton
        variant="secondary"
        content={{ text: "Reset demo data (testing)", order: ["text", "icon"] }}
        onPress={confirmReset}
      />
    </AppScreen>
  );
}
