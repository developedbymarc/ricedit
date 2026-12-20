import { createContext, useContext, type ReactNode } from "react";

import { useAppData } from "@/context/AppDataContext";

export type TAppStatusContext = {
  isLoading: boolean;
  isSaving: boolean;
  loadError: string[];
  saveError: string[];
  retryLoad: () => void;
  dismissSaveError: () => void;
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
  } = useAppData();

  const value: TAppStatusContext = {
    isLoading,
    isSaving,
    loadError,
    saveError,
    retryLoad,
    dismissSaveError,
  };

  return (
    <AppStatusContext.Provider value={value}>
      {children}
    </AppStatusContext.Provider>
  );
}
