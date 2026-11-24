import { router } from "expo-router";
import { useEffect, useState } from "react";
import { Alert } from "react-native";

import AppLoader from "@/components/ui/feedback/AppLoader";
import AppToast from "@/components/ui/feedback/AppToast";
import AppChipSelect from "@/components/ui/form/AppChipSelect";
import AppScreen from "@/components/layout/AppScreen";
import SetupCard from "@/components/layout/SetupCard";
import AppButton from "@/components/ui/general/AppButton";
import AppTextInput from "@/components/ui/form/AppTextInput";
import { useApp } from "@/context/AppContext";
import type { TSetup } from "@/data/types";

import {
  DISTRO_FILTERS,
  DEWM_FILTERS,
  SHELL_FILTERS,
  TERMINAL_FILTERS,
  type TDistroFilter,
  type TDewmFilter,
  type TShellFilter,
  type TTerminalFilter,
} from "@/lib/api/setup";
import { useDebounce } from "@/hooks/useDebounce";
// TODO: move these out to the @/data/types.tsx file

export default function FeedScreen() {
  const {
    isLoading,
    loadError,
    retryLoad,
    setups,
    getUserName,
    saveError,
    dismissSaveError,
    filterSetups,
  } = useApp();

  const [searchText, setSearchText] = useState("");
  const debouncedSearchText = useDebounce(searchText);
  const [distro, setDistro] = useState<TDistroFilter>("Any");
  const [dewm, setDewm] = useState<TDewmFilter>("Any");
  const [shell, setShell] = useState<TShellFilter>("Any");
  const [terminal, setTerminal] = useState<TTerminalFilter>("Any");

  const [visibleSetups, setVisibleSetups] = useState<TSetup[]>([]);

  useEffect(() => {
    filterSetups(searchText, distro, dewm, shell, terminal)
      .then((result) => {
        if (!result.success) {
          return [];
        }
        return result.data;
      })
      .then((setups) => setVisibleSetups(setups));
  }, [debouncedSearchText, distro, dewm, shell, terminal]);

  function clearFilters() {
    setSearchText("");
    setDistro("Any");
    setDewm("Any");
    setShell("Any");
  }

  function openSetup(setup: TSetup) {
    router.push({ pathname: "/setup/[id]", params: { id: setup.id } });
  }

  function openCreateForm() {
    // router.push("/setup-form");
    Alert.alert("Create setup", "The setup form is not available yet.");
  }

  if (isLoading) return <AppLoader text="Loading setups..." />;

  function DisplayError() {
    if (loadError.length !== 0) {
      return (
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
      );
    }

    if (saveError.length !== 0) {
      return (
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
      );
    }
  }

  return (
    <AppScreen edges={[]}>
      <DisplayError />

      <AppTextInput
        value={searchText}
        onChangeText={setSearchText}
        placeholder="Search setups, tags, terminals..."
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

      {setups.length === 0 && (
        <AppToast
          title="No setups yet"
          message="Share your setup to get the feed started."
          actions={[
            {
              actionContent: {
                text: "Create setup",
                icon: "add-outline",
                order: ["text", "icon"],
              },
              onAction: openCreateForm,
            },
          ]}
        />
      )}

      {setups.length > 0 && visibleSetups.length === 0 && (
        <AppToast
          title="No setups match"
          message="Try a different search or clear the filters."
          actions={[
            {
              actionContent: {
                text: "Clear filters",
                icon: "close-outline",
                order: ["text", "icon"],
              },
              onAction: clearFilters,
            },
          ]}
        />
      )}
      {visibleSetups.map((setup) => (
        <SetupCard
          key={setup.id}
          setup={setup}
          ownerName={getUserName(setup.ownerId)}
          onOpen={openSetup}
        />
      ))}
    </AppScreen>
  );
}
