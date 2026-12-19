import { createContext, useContext, type ReactNode } from "react";

import * as mockData from "@/data/mockData";
import type { TActionResult } from "@/data/types";
import { useAppData } from "@/context/AppDataContext";
import type { TActionCallbacks } from "@/context/types";
import * as storage from "@/lib/utils/storage";

export type TAppStatusContext = {
  isLoading: boolean;
  isSaving: boolean;
  loadError: string[];
  saveError: string[];
  retryLoad: () => void;
  dismissSaveError: () => void;
  resetDemoData: (
    callbacks?: TActionCallbacks<"Demo data reset successfully", never>,
  ) => void;
};

const AppStatusContext = createContext<TAppStatusContext | null>(null);

export function useAppStatus(): TAppStatusContext {
  const value = useContext(AppStatusContext);
  if (value === null) {
    throw new Error("useAppStatus must be used inside AppProvider");
  }
  return value;
}

type TAppStatusProviderProps = { children: ReactNode };

export function AppStatusProvider({ children }: TAppStatusProviderProps) {
  const {
    isLoading,
    isSaving,
    loadError,
    saveError,
    retryLoad,
    dismissSaveError,
    runMutation,
  } = useAppData();

  const resetDemoData: TAppStatusContext["resetDemoData"] = (callbacks) => {
    const data = mockData.createMockAppData();
    const operation: Promise<
      TActionResult<"Demo data reset successfully", never>
    > = storage.saveAppData(data).then(() => ({
      success: true,
      data: "Demo data reset successfully",
    }));

    runMutation(operation, callbacks, "Could not reset demo data.");
  };

  const value: TAppStatusContext = {
    isLoading,
    isSaving,
    loadError,
    saveError,
    retryLoad,
    dismissSaveError,
    resetDemoData,
  };

  return (
    <AppStatusContext.Provider value={value}>
      {children}
    </AppStatusContext.Provider>
  );
}
