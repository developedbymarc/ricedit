import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

import * as mockData from "@/data/mockData";
import type {
  TActionResult,
  TAppData,
  TDesktopWM,
  TDistro,
  TQueueEntry,
  TQueueStatus,
  TReport,
  TSetup,
  TShell,
  TTerminal,
  TUser,
  TVerdict,
} from "@/data/types";
import type { FieldErrors } from "@/data/schemas";

import * as storage from "@/lib/utils/storage";
import * as authApi from "@/lib/api/auth";
import * as profileApi from "@/lib/api/profile";
import * as setupApi from "@/lib/api/setup";

export type TQueuedSetup = { setup: TSetup; status: TQueueStatus };

export type TActionCallbacks<TData, TError> = {
  onSuccess?: (data: TData) => void;
  onError?: (error: TError) => void;
  onUnexpectedError?: (error: unknown) => void;
};

export type TAppContext = {
  // loading + errors
  isLoading: boolean;
  isSaving: boolean;
  loadError: string[];
  saveError: string[];
  retryLoad: () => void;
  dismissSaveError: () => void;

  // user session
  user: TUser | null;
  hasSeenWalkthrough: boolean; // cache it in context to avoid loading AsyncStorage every time
  markWalkthroughSeen: (callbacks?: TActionCallbacks<void, never>) => void;
  signUp: (
    userName: string,
    email: string,
    password: string,
    confirmPassword: string,
    callbacks?: TActionCallbacks<"Signed up successfully", "Bad Request">,
  ) => void;
  signIn: (
    email: string,
    password: string,
    callbacks?: TActionCallbacks<string, "Email or password incorrect">,
  ) => void;
  logout: (
    callbacks?: TActionCallbacks<"Logged out successfully", "Not logged in">,
  ) => void;
  resetPassword: (
    email: string,
    currentPassword: string,
    newPassword: string,
    confirmNewPassword: string,
    callbacks?: TActionCallbacks<
      "Password reset successfully",
      string | FieldErrors
    >,
  ) => void;
  resetForgottenPassword: (
    email: string,
    newPassword: string,
    confirmNewPassword: string,
    callbacks?: TActionCallbacks<
      "Password reset successfully",
      FieldErrors
    >,
  ) => void;
  updateProfile: (
    userName?: string,
    bio?: string,
    callbacks?: TActionCallbacks<
      TUser,
      "You must be logged in to update your profile" | "User not found"
    >,
  ) => void;

  // user's queue
  queuedSetups: TQueuedSetup[];
  getQueueEntry: (setupId: string) => TQueueEntry | null;
  saveToQueue: (
    setupId: string,
    status: TQueueStatus,
    callbacks?: TActionCallbacks<
      "Queue entry saved successfully",
      "Failed to save queue entry"
    >,
  ) => void;
  changeQueueStatus: (
    setupId: string,
    status: TQueueStatus,
    callbacks?: TActionCallbacks<
      "Queue status changed successfully",
      "Failed to change queue status"
    >,
  ) => void;
  removeFromQueue: (
    setupId: string,
    callbacks?: TActionCallbacks<
      "Removed from queue successfully",
      "Failed to remove from queue"
    >,
  ) => void;

  // users
  getUserName: (userId: string) => string;

  // setups
  setups: TSetup[];
  addSetup: (
    title: string,
    description: string,
    repoUrl: string,
    distro?: TDistro,
    dewm?: TDesktopWM,
    shell?: TShell,
    terminal?: TTerminal,
    callbacks?: TActionCallbacks<
      "Setup added successfully",
      "Failed to add setup"
    >,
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
  ) => void;
  deleteSetup: (
    setupId: string,
    callbacks?: TActionCallbacks<
      "Setup deleted successfully",
      "Failed to delete setup"
    >,
  ) => void;
  filterSetups: (
    searchText: string,
    distro: "Any" | TDistro,
    dewm: "Any" | TDesktopWM,
    shell: "Any" | TShell,
    terminal: "Any" | TTerminal,
  ) => TSetup[];
  getReportsForSetup: (setupId: string) => TReport[];
  addReport: (
    setupId: string,
    distro: TDistro,
    verdict: TVerdict,
    callbacks?: TActionCallbacks<
      "Report added successfully",
      "Failed to add report"
    >,
  ) => void;

  // demo
  resetDemoData: (
    callbacks?: TActionCallbacks<"Demo data reset successfully", never>,
  ) => void;
};

const AppContext = createContext<TAppContext | null>(null);

export function useApp(): TAppContext {
  const value = useContext(AppContext);
  if (value === null) {
    throw new Error("useApp must be used inside its context provider");
  }

  return value;
}

type AppProviderProps = { children: ReactNode };

export default function AppProvider({ children }: AppProviderProps) {
  const [isLoading, setIsLoading] = useState(true);
  const [pendingMutations, setPendingMutations] = useState(0);
  const [reloadCount, setReloadCount] = useState(0);
  const [loadError, setLoadError] = useState<string[]>([]);
  const [saveError, setSaveError] = useState<string[]>([]);

  const [users, setUsers] = useState<TUser[]>([]);
  const [setups, setSetups] = useState<TSetup[]>([]);
  const [queue, setQueue] = useState<TQueueEntry[]>([]);
  const [reports, setReports] = useState<TReport[]>([]);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [hasSeenWalkthrough, setHasSeenWalkthrough] = useState(false);

  const applyData = (data: TAppData) => {
    setUsers(data.users);
    setSetups(data.setups);
    setQueue(data.queue);
    setReports(data.reports);
    setCurrentUserId(data.currentUserId);
    setHasSeenWalkthrough(data.hasSeenWalkthrough);
  };

  useEffect(() => {
    let isCancelled = false;

    storage.loadAppData()
      .then((data) => {
        if (!isCancelled) applyData(data);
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

    return () => { isCancelled = true; }
  }, [reloadCount]);

  const refresh = () =>
    storage.loadAppData().then((data) => {
      applyData(data);
    });

  const reportUnexpectedError = (
    error: unknown,
    fallback: string,
    onUnexpectedError?: (error: unknown) => void,
  ) => {
    setSaveError([
      error instanceof Error && error.message ? error.message : fallback,
    ]);
    onUnexpectedError?.(error);
  };

  const runTask = <TData,>(
    operation: Promise<TData>,
    callbacks?: TActionCallbacks<TData, never>,
    fallback = "Could not save your changes.",
  ): void => {
    setSaveError([]);
    setPendingMutations((count) => count + 1);
    operation
      .then((data) => {
        callbacks?.onSuccess?.(data);
      })
      .catch((error: unknown) => {
        reportUnexpectedError(error, fallback, callbacks?.onUnexpectedError);
      })
      .finally(() => {
        setPendingMutations((count) => Math.max(0, count - 1));
      });
  };

  const runMutation = <TData, TError>(
    operation: Promise<TActionResult<TData, TError>>,
    callbacks: TActionCallbacks<TData, TError> | undefined,
    onFailure: (error: TError) => void,
    afterSuccess?: (data: TData) => Promise<void>,
    fallback = "Could not save your changes.",
  ): void => {
    setSaveError([]);
    setPendingMutations((count) => count + 1);
    operation
      .then((result) => {
        if (!result.success) {
          onFailure(result.error);
          callbacks?.onError?.(result.error);
          return;
        }

        const sideEffect = afterSuccess?.(result.data) ?? Promise.resolve();
        return sideEffect
          .then(refresh)
          .then(() => callbacks?.onSuccess?.(result.data));
      })
      .catch((error: unknown) => {
        reportUnexpectedError(error, fallback, callbacks?.onUnexpectedError);
      })
      .finally(() => {
        setPendingMutations((count) => Math.max(0, count - 1));
      });
  };

  const setSaveErrorFrom = (error: string | FieldErrors) => {
    if (typeof error === "string") {
      setSaveError([error]);
      return;
    }

    setSaveError(
      Object.values(error).map(
        (message) => message ?? "An error occurred while saving.",
      ),
    );
  };

  // loading
  const retryLoad: TAppContext["retryLoad"] = () => {
    setIsLoading(true);
    setLoadError([]);
    setReloadCount(count => count + 1);
  }

  const dismissSaveError: TAppContext["dismissSaveError"] = () => {
    setSaveError([]);
  }

  // session
  const markWalkthroughSeen: TAppContext["markWalkthroughSeen"] = (callbacks) =>
    runTask(
      storage.saveData<"hasSeenWalkthrough">("hasSeenWalkthrough", true)
        .then(() => {
          setHasSeenWalkthrough(true);
        }),
      callbacks,
      "Could not save walkthrough progress.",
    );

  const signUp: TAppContext["signUp"] = (
    userName, email, password, confirmPassword, callbacks,
  ) => runMutation(
    authApi.signUp(userName, email, password, confirmPassword),
    callbacks,
    setSaveErrorFrom,
    undefined,
    "Could not create your account.",
  );

  const signIn: TAppContext["signIn"] = (email, password, callbacks) =>
    runMutation(
      authApi.signIn(email, password),
      callbacks,
      setSaveErrorFrom,
      (userId) => storage.saveData<"currentUserId">("currentUserId", userId),
      "Could not sign in.",
    );

  const logout: TAppContext["logout"] = (callbacks) =>
    runMutation(
      authApi.logout(),
      callbacks,
      setSaveErrorFrom,
      undefined,
      "Could not log out.",
    );

  const updateProfile: TAppContext["updateProfile"] = (
    userName, bio, callbacks,
  ) => runMutation(
    profileApi.updateProfile(userName, bio),
    callbacks,
    setSaveErrorFrom,
    undefined,
    "Could not update your profile.",
  );

  const resetPassword: TAppContext["resetPassword"] = (
    email, currentPassword, newPassword, confirmNewPassword, callbacks,
  ) => runMutation(
      authApi.resetPassword(email, currentPassword, newPassword, confirmNewPassword),
      callbacks,
      setSaveErrorFrom,
      undefined,
      "Could not reset your password.",
    );

  const resetForgottenPassword: TAppContext["resetForgottenPassword"] = (
    email, newPassword, confirmNewPassword, callbacks,
  ) => runMutation(
      authApi.resetForgottenPassword(email, newPassword, confirmNewPassword),
      callbacks,
      setSaveErrorFrom,
      undefined,
      "Could not reset your password.",
    );

  // demo
  const resetDemoData: TAppContext["resetDemoData"] = (callbacks) => {
    const data = mockData.createMockAppData();
    runTask(
      storage.saveAppData(data).then(() => {
        applyData(data);
        return "Demo data reset successfully" as const;
      }),
      callbacks,
      "Could not reset demo data.",
    );
  }

  // profile
  const getUserName: TAppContext["getUserName"] = (userId) => {
    return users.find((item) => item.id === userId)?.userName ?? "Unknown";
  }

  // setups
  const addSetup: TAppContext["addSetup"] = (
    title, description, repoUrl, distro = "Other", dewm = "Other",
    shell = "Other", terminal = "Other", callbacks,
  ) => runMutation(
    setupApi.addSetup(title, description, repoUrl, distro, dewm, shell, terminal),
    callbacks,
    setSaveErrorFrom,
    undefined,
    "Could not add the setup.",
  );

  const updateSetup: TAppContext["updateSetup"] = (
    setupId, title, description, repoUrl, distro, dewm, shell, terminal, callbacks,
  ) => runMutation(
      setupApi.updateSetup(setupId, title, description, repoUrl, distro, dewm, shell, terminal),
      callbacks,
      setSaveErrorFrom,
      undefined,
      "Could not update the setup.",
    );

  const deleteSetup: TAppContext["deleteSetup"] = (setupId, callbacks) =>
    runMutation(
      setupApi.deleteSetup(setupId),
      callbacks,
      setSaveErrorFrom,
      undefined,
      "Could not delete the setup.",
    );

  const filterSetups: TAppContext["filterSetups"] = (
    searchText: string,
    distro,
    dewm,
    shell,
    terminal,
  ) => setupApi.filterSetups(setups, searchText, distro, dewm, shell, terminal);

  // queue
  const getQueueEntry: TAppContext["getQueueEntry"] = (setupId) => {
    return queue.find(
      (entry) => entry.setupId === setupId && entry.userId === currentUserId,
    ) ?? null;
  }

  const saveToQueue: TAppContext["saveToQueue"] = (setupId, status, callbacks) =>
    runMutation(
      setupApi.saveToQueue(setupId, status),
      callbacks,
      setSaveErrorFrom,
      undefined,
      "Could not save this setup to Try Later.",
    );

  const changeQueueStatus: TAppContext["changeQueueStatus"] = (
    setupId, status, callbacks,
  ) => runMutation(
    setupApi.changeQueueStatus(setupId, status),
    callbacks,
    setSaveErrorFrom,
    undefined,
    "Could not update the Try Later status.",
  );

  const removeFromQueue: TAppContext["removeFromQueue"] = (setupId, callbacks) =>
    runMutation(
      setupApi.removeFromQueue(setupId),
      callbacks,
      setSaveErrorFrom,
      undefined,
      "Could not remove this setup from Try Later.",
    );

  // reports
  const getReportsForSetup: TAppContext["getReportsForSetup"] = (setupId) => {
    return reports.filter((report) => report.setupId === setupId);
  }

  const addReport: TAppContext["addReport"] = (
    setupId, distro, verdict, callbacks,
  ) => runMutation(
    setupApi.addReport(setupId, distro, verdict),
    callbacks,
    setSaveErrorFrom,
    undefined,
    "Could not save your compatibility report.",
  );

  // derived values
  const user = users.find(user => user.id === currentUserId) ?? null;
  const myQueue = queue.filter(entry => entry.userId === currentUserId);

  const queuedSetups: TQueuedSetup[] = [];
  for (const entry of myQueue) {
    const setup = setups.find(s => s.id === entry.setupId);
    if (setup !== undefined) {
      queuedSetups.push({ setup, status: entry.status })
    }
  }

  const value: TAppContext = {
    isLoading,
    isSaving: pendingMutations > 0,
    loadError,
    saveError,
    retryLoad,
    dismissSaveError,
    user,
    hasSeenWalkthrough,
    markWalkthroughSeen,
    signIn,
    signUp,
    logout,
    updateProfile,
    resetPassword,
    resetForgottenPassword,
    resetDemoData,
    setups,
    getUserName,
    addSetup,
    updateSetup,
    deleteSetup,
    filterSetups,
    queuedSetups,
    getQueueEntry,
    saveToQueue,
    changeQueueStatus,
    removeFromQueue,
    getReportsForSetup,
    addReport,
  };

  return (<AppContext.Provider value={value}>{children}</AppContext.Provider>);
}
