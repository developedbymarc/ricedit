import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

import type { TAppData } from "@/data/types";
import { loadBackendAppData } from "../lib/api/appData";
import type { TMutationRunner } from "@/context/types";

type TAppDataContext = {
  data: TAppData;
  isLoading: boolean;
  isSaving: boolean;
  loadError: string[];
  saveError: string[];
  refreshData: () => Promise<void>;
  retryLoad: () => void;
  dismissSaveError: () => void;
  runMutation: TMutationRunner;
};

const AppDataContext = createContext<TAppDataContext | null>(null);

export function useAppData(): TAppDataContext {
  const value = useContext(AppDataContext);
  if (value === null) {
    throw new Error("useAppData must be used inside AppProvider");
  }
  return value;
}

type TAppDataProviderProps = { children: ReactNode };

export function AppDataProvider({ children }: TAppDataProviderProps) {
  const [data, setData] = useState<TAppData>({
    options: {
      distros: [],
      dewms: [],
      shells: [],
      terminals: [],
      queueStatuses: [],
      verdicts: [],
    },
    users: [],
    setups: [],
    queue: [],
    reports: [],
    currentUserId: null,
    hasSeenWalkthrough: false,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [pendingMutations, setPendingMutations] = useState(0);
  const [reloadCount, setReloadCount] = useState(0);
  const [loadError, setLoadError] = useState<string[]>([]);
  const [saveError, setSaveError] = useState<string[]>([]);

  useEffect(() => {
    let isCancelled = false;

    loadBackendAppData()
      .then((loadedData) => {
        if (!isCancelled) setData(loadedData);
      })
      .catch((error: unknown) => {
        if (!isCancelled) {
          setLoadError([
            error instanceof Error && error.message
              ? error.message
              : "Could not load your data. Please try again.",
          ]);
        }
      })
      .finally(() => {
        if (!isCancelled) setIsLoading(false);
      });

    return () => {
      isCancelled = true;
    };
  }, [reloadCount]);

  const refreshData = async () => {
    const loadedData = await loadBackendAppData();
    setData(loadedData);
    setLoadError([]);
  };

  const setErrorFrom = (error: unknown, fallback: string) => {
    if (typeof error === "string") {
      setSaveError([error]);
      return;
    }

    if (error !== null && typeof error === "object") {
      const messages = Object.values(error).filter(
        (message): message is string => typeof message === "string",
      );
      if (messages.length > 0) {
        setSaveError(messages);
        return;
      }
    }

    setSaveError([fallback]);
  };

  const runMutation: TMutationRunner = (
    operation,
    callbacks,
    fallback,
    onFailure,
    afterSuccess,
  ) => {
    setSaveError([]);
    setPendingMutations((count) => count + 1);

    operation
      .then((result) => {
        if (!result.success) {
          setErrorFrom(result.error, fallback);
          onFailure?.(result.error);
          callbacks?.onError?.(result.error);
          return;
        }

        return Promise.resolve(afterSuccess?.(result.data))
          .then(refreshData)
          .then(() => callbacks?.onSuccess?.(result.data));
      })
      .catch((error: unknown) => {
        setErrorFrom(error, fallback);
        callbacks?.onUnexpectedError?.(error);
      })
      .finally(() => {
        setPendingMutations((count) => Math.max(0, count - 1));
      });
  };

  const value: TAppDataContext = {
    data,
    isLoading,
    isSaving: pendingMutations > 0,
    loadError,
    saveError,
    refreshData,
    retryLoad: () => {
      setLoadError([]);
      setIsLoading(true);
      setReloadCount((count) => count + 1);
    },
    dismissSaveError: () => setSaveError([]),
    runMutation,
  };

  return (
    <AppDataContext.Provider value={value}>{children}</AppDataContext.Provider>
  );
}
