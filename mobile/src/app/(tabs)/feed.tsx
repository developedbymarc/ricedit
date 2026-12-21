import { router } from "expo-router";
import { useRef, useState } from "react";
import {
  StyleSheet,
  View,
  type ScrollViewInstance,
} from "react-native";

import AppLoader from "@/components/ui/feedback/AppLoader";
import AppToast from "@/components/ui/feedback/AppToast";
import AppDropdownSelect from "@/components/ui/form/AppDropdownSelect";
import AppScreen from "@/components/layout/AppScreen";
import SetupCard from "@/components/layout/SetupCard";
import AppButton from "@/components/ui/general/AppButton";
import AppText from "@/components/ui/general/AppText";
import AppTextInput from "@/components/ui/form/AppTextInput";
import AppView from "@/components/ui/general/AppView";
import AppCollapsible from "@/components/ui/general/AppCollapsible";
import { Radius, Spacing } from "@/constants/theme";
import { useAuth } from "@/context/AuthContext";
import { useAppData } from "@/context/AppDataContext";
import { useAppStatus } from "@/context/AppStatusContext";
import { useSetups } from "@/context/SetupsContext";
import type {
  TSetup,
  TDistroFilter,
  TDewmFilter,
  TShellFilter,
  TTerminalFilter,
} from "@/data/types";

import { useDebounce } from "@/hooks/useDebounce";

export default function FeedScreen() {
  const { isLoading, loadError, retryLoad, saveError, dismissSaveError } =
    useAppStatus();
  const { setups, options, filterSetups } = useSetups();
  const { refreshData } = useAppData();
  const { getUserName } = useAuth();

  const [searchText, setSearchText] = useState("");
  const debouncedSearchText = useDebounce(searchText);
  const [distro, setDistro] = useState<TDistroFilter>("Any");
  const [dewm, setDewm] = useState<TDewmFilter>("Any");
  const [shell, setShell] = useState<TShellFilter>("Any");
  const [terminal, setTerminal] = useState<TTerminalFilter>("Any");
  const [filtersExpanded, setFiltersExpanded] = useState(false);

  const scrollViewRef = useRef<ScrollViewInstance | null>(null);

  const [isRefreshing, setIsRefreshing] = useState(false);
  const [refreshError, setRefreshError] = useState("");

  async function handleRefresh() {
    if (isRefreshing) return;
    setIsRefreshing(true);
    setRefreshError("");
    try {
      await refreshData();
    } catch (error) {
      setRefreshError(
        error instanceof Error
          ? error.message
          : "Couldn't refresh the feed. Pull down to try again.",
      );
    } finally {
      setIsRefreshing(false);
    }
  }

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

  if (loadError.length !== 0) {
    return (
      <AppScreen centered>
        <AppToast
          isError
          title="Backend unavailable"
          message={loadError[0]}
          actions={[
            {
              actionContent: {
                text: "Try again",
                icon: "reload-outline",
              },
              onAction: retryLoad,
            },
          ]}
        />
      </AppScreen>
    );
  }

  const displayError =
    saveError.length !== 0 ? (
        <AppToast
          isError
          title="Error saving setup"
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
      ) : null;

  return (
    <AppScreen
      edges={[]}
      scrollViewRef={scrollViewRef}
      refreshing={isRefreshing}
      onRefresh={() => void handleRefresh()}
      footer={
        <View style={styles.footer}>
          <AppButton
            variant="secondary"
            style={styles.backToTopButton}
            content={{
              icon: "arrow-up-outline",
            }}
            onPress={() => scrollViewRef.current?.scrollTo({ y: 0, animated: true })}
          />
        </View>
      }
    >
      {refreshError ? (
        <AppToast
          isError
          title="Couldn't refresh the feed"
          message={refreshError}
          actions={[]}
        />
      ) : null}
      {displayError}

      <AppTextInput
        value={searchText}
        onChangeText={setSearchText}
        placeholder="Search setups, distros, terminals..."
        autoCapitalize="none"
        autoCorrect={false}
        onFocus={() => setFiltersExpanded(true)}
      />
      <AppCollapsible
        expanded={filtersExpanded}
        onExpandedChange={setFiltersExpanded}
        showLabel="Show filters"
        hideLabel="Hide filters"
        headerAction={
          <AppButton
            variant="secondary"
            content={{
              text: "Clear filters",
              icon: "close-outline",
            }}
            disabled={!hasActiveFilters}
            onPress={clearFilters}
          />
        }
      >
        <View style={styles.optionRow}>
          <AppDropdownSelect
            compact
            label="Distro"
            options={["Any", ...options.distros]}
            selected={distro}
            onChange={setDistro}
          />
          <AppDropdownSelect
            compact
            label="DE / WM"
            options={["Any", ...options.dewms]}
            selected={dewm}
            onChange={setDewm}
          />
          <AppDropdownSelect
            compact
            label="Shell"
            options={["Any", ...options.shells]}
            selected={shell}
            onChange={setShell}
          />
          <AppDropdownSelect
            compact
            label="Terminal"
            options={["Any", ...options.terminals]}
            selected={terminal}
            onChange={setTerminal}
          />
        </View>
      </AppCollapsible>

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
  optionRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "flex-start",
    gap: Spacing.two,
  },
  footer: {
    position: "absolute",
    right: Spacing.four,
    bottom: Spacing.four,
    zIndex: 10,
    elevation: 4,
  },
  backToTopButton: {
    width: 48,
    height: 48,
    paddingHorizontal: 0,
    borderRadius: Radius.full,
  },
  emptyState: {
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.three,
    padding: Spacing.four,
  },
});
