import { router } from "expo-router";
import { useRef, useState } from "react";
import {
  StyleSheet,
  View,
  type ScrollViewInstance,
} from "react-native";

import AppLoader from "@/components/ui/feedback/AppLoader";
import AppToast from "@/components/ui/feedback/AppToast";
import AppChipSelect from "@/components/ui/form/AppChipSelect";
import AppScreen from "@/components/layout/AppScreen";
import SetupCard from "@/components/layout/SetupCard";
import AppButton from "@/components/ui/general/AppButton";
import AppText from "@/components/ui/general/AppText";
import AppTextInput from "@/components/ui/form/AppTextInput";
import AppView from "@/components/ui/general/AppView";
import { Spacing } from "@/constants/theme";
import { useAuth } from "@/context/AuthContext";
import { useAppStatus } from "@/context/AppStatusContext";
import { useSetups } from "@/context/SetupsContext";
import type {
  TSetup,
  TDistroFilter,
  TDewmFilter,
  TShellFilter,
  TTerminalFilter,
} from "@/data/types";

import {
  DISTRO_FILTERS,
  DEWM_FILTERS,
  SHELL_FILTERS,
  TERMINAL_FILTERS,
} from "@/data/options";
import { useDebounce } from "@/hooks/useDebounce";

export default function FeedScreen() {
  const { isLoading, loadError, retryLoad, saveError, dismissSaveError } =
    useAppStatus();
  const { setups, filterSetups } = useSetups();
  const { getUserName } = useAuth();

  const [searchText, setSearchText] = useState("");
  const debouncedSearchText = useDebounce(searchText);
  const [distro, setDistro] = useState<TDistroFilter>("Any");
  const [dewm, setDewm] = useState<TDewmFilter>("Any");
  const [shell, setShell] = useState<TShellFilter>("Any");
  const [terminal, setTerminal] = useState<TTerminalFilter>("Any");

  const scrollViewRef = useRef<ScrollViewInstance | null>(null);

  const visibleSetups = filterSetups(
    debouncedSearchText,
    distro,
    dewm,
    shell,
    terminal,
  );

  function clearFilters() {
    setSearchText("");
    setDistro("Any");
    setDewm("Any");
    setShell("Any");
    setTerminal("Any");
  }

  const hasActiveFilters =
    searchText.trim().length > 0 ||
    distro !== "Any" ||
    dewm !== "Any" ||
    shell !== "Any" ||
    terminal !== "Any";

  function openSetup(setup: TSetup) {
    router.push({ pathname: "/setup/[id]", params: { id: setup.id } });
  }

  function openCreateForm() {
    router.push("/setup-form");
  }

  if (isLoading) return <AppLoader text="Loading setups..." />;

  const displayError =
    loadError.length !== 0 ? (
        <AppToast
          isError
          title="Could not load setups"
          message={loadError[0]}
          actions={[
            {
              actionContent: {
                text: "Try again",
                icon: "reload-outline",
                order: ["text", "icon"],
              },
              onAction: retryLoad,
            },
          ]}
        />
      ) : saveError.length !== 0 ? (
        <AppToast
          isError
          title="Error saving setup"
          message={saveError[0]}
          actions={[
            {
              actionContent: {
                text: "Dismmiss",
                icon: "close-outline",
                order: ["text", "icon"],
              },
              onAction: dismissSaveError,
            },
          ]}
        />
      ) : null;

  return (
    <AppScreen
      edges={[]}
      scrollViewRef={scrollViewRef}
      footer={
        <View style={styles.footer}>
          <AppButton
            variant="secondary"
            style={styles.footerButton}
            content={{
              text: "Back to filters",
              icon: "arrow-up-outline",
              order: ["text", "icon"],
            }}
            onPress={() => scrollViewRef.current?.scrollTo({ y: 0, animated: true })}
          />
          <AppButton
            variant="secondary"
            style={styles.footerButton}
            content={{
              text: "Clear filters",
              icon: "close-outline",
              order: ["text", "icon"],
            }}
            disabled={!hasActiveFilters}
            onPress={clearFilters}
          />
        </View>
      }
    >
      {displayError}

      <AppTextInput
        value={searchText}
        onChangeText={setSearchText}
        placeholder="Search setups, distros, terminals..."
        autoCapitalize="none"
        autoCorrect={false}
      />
      <AppChipSelect
        label="Distro"
        options={DISTRO_FILTERS}
        selected={distro}
        onChange={setDistro}
      />
      <AppChipSelect
        label="DE / WM"
        options={DEWM_FILTERS}
        selected={dewm}
        onChange={setDewm}
      />
      <AppChipSelect
        label="Shell"
        options={SHELL_FILTERS}
        selected={shell}
        onChange={setShell}
      />
      <AppChipSelect
        label="Terminal"
        options={TERMINAL_FILTERS}
        selected={terminal}
        onChange={setTerminal}
      />

      {setups.length === 0 ? (
        <AppView themeColor="backgroundElement" style={styles.emptyState}>
          <AppText type="subtitle">No setups yet</AppText>
          <AppText themeColor="textSecondary">
            Share your setup to get the feed started.
          </AppText>
          <AppButton
            content={{
              text: "Create setup",
              icon: "add-outline",
              order: ["text", "icon"],
            }}
            onPress={openCreateForm}
          />
        </AppView>
      ) : visibleSetups.length === 0 ? (
        <AppView themeColor="backgroundElement" style={styles.emptyState}>
          <AppText type="subtitle">No setups match</AppText>
          <AppText themeColor="textSecondary">
            Try a different search or filter, or clear your filters.
          </AppText>
        </AppView>
      ) : (
        visibleSetups.map((setup) => (
          <SetupCard
            key={setup.id}
            setup={setup}
            ownerName={getUserName(setup.ownerId)}
            onOpen={openSetup}
          />
        ))
      )}
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  footer: {
    flexDirection: "row",
    gap: Spacing.two,
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.two,
  },
  footerButton: { flex: 1 },
  emptyState: {
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.three,
    padding: Spacing.four,
  },
});
