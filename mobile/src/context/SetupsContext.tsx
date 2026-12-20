import { createContext, useContext, type ReactNode } from "react";

import type {
  TDesktopWM,
  TDistro,
  TDewmFilter,
  TDistroFilter,
  TShellFilter,
  TSetup,
  TShell,
  TTerminalFilter,
  TTerminal,
  TOptionSets,
} from "@/data/types";
import * as setupApi from "@/lib/api/setup";
import type { TSetupImage } from "@/lib/api/setup";
import { useAppData } from "@/context/AppDataContext";
import type { TActionCallbacks } from "@/context/types";

export type TSetupsContext = {
  setups: TSetup[];
  options: TOptionSets;
  filterSetups: (
    searchText: string,
    distro: TDistroFilter,
    dewm: TDewmFilter,
    shell: TShellFilter,
    terminal: TTerminalFilter,
  ) => TSetup[];
  addSetup: (
    title: string,
    description: string,
    repoUrl: string,
    distro: TDistro,
    dewm: TDesktopWM,
    shell: TShell,
    terminal: TTerminal,
    callbacks?: TActionCallbacks<
      "Setup added successfully",
      "Failed to add setup"
    >,
    thumbnail?: TSetupImage,
  ) => void;
  updateSetup: (
    setupId: string,
    title?: string,
    description?: string,
    repoUrl?: string,
    distro?: TDistro,
    dewm?: TDesktopWM,
    shell?: TShell,
    terminal?: TTerminal,
    callbacks?: TActionCallbacks<
      "Setup updated successfully",
      "Failed to update setup"
    >,
    thumbnail?: TSetupImage | null,
  ) => void;
  deleteSetup: (
    setupId: string,
    callbacks?: TActionCallbacks<
      "Setup deleted successfully",
      "Failed to delete setup"
    >,
  ) => void;
};

const SetupsContext = createContext<TSetupsContext | null>(null);

export function useSetups(): TSetupsContext {
  const value = useContext(SetupsContext);
  if (value === null) {
    throw new Error("useSetups must be used inside AppProvider");
  }
  return value;
}

type TSetupsProviderProps = { children: ReactNode };

export function SetupsProvider({ children }: TSetupsProviderProps) {
  const { data, runMutation } = useAppData();

  const value: TSetupsContext = {
    setups: data.setups,
    options: data.options,
    filterSetups: (searchText, distro, dewm, shell, terminal) =>
      setupApi.filterSetups(
        data.setups,
        searchText,
        distro,
        dewm,
        shell,
        terminal,
      ),
    addSetup: (
      title,
      description,
      repoUrl,
      distro,
      dewm,
      shell,
      terminal,
      callbacks,
      thumbnail,
    ) => runMutation(
      setupApi.addSetup(
        title,
        description,
        repoUrl,
        distro,
        dewm,
        shell,
        terminal,
        thumbnail,
      ),
      callbacks,
      "Could not add the setup.",
    ),
    updateSetup: (
      setupId,
      title,
      description,
      repoUrl,
      distro,
      dewm,
      shell,
      terminal,
      callbacks,
      thumbnail,
    ) => runMutation(
      setupApi.updateSetup(
        setupId,
        title,
        description,
        repoUrl,
        distro,
        dewm,
        shell,
        terminal,
        thumbnail,
      ),
      callbacks,
      "Could not update the setup.",
    ),
    deleteSetup: (setupId, callbacks) =>
      runMutation(
        setupApi.deleteSetup(setupId),
        callbacks,
        "Could not delete the setup.",
      ),
  };

  return (
    <SetupsContext.Provider value={value}>{children}</SetupsContext.Provider>
  );
}
