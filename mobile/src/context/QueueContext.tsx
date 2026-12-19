import { createContext, useContext, type ReactNode } from "react";

import type { TQueueEntry, TQueueStatus, TSetup } from "@/data/types";
import * as setupApi from "@/lib/api/setup";
import { useAppData } from "@/context/AppDataContext";
import type { TActionCallbacks } from "@/context/types";

export type TQueuedSetup = { setup: TSetup; status: TQueueStatus };

export type TQueueContext = {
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
};

const QueueContext = createContext<TQueueContext | null>(null);

export function useQueue(): TQueueContext {
  const value = useContext(QueueContext);
  if (value === null) {
    throw new Error("useQueue must be used inside AppProvider");
  }
  return value;
}

type TQueueProviderProps = { children: ReactNode };

export function QueueProvider({ children }: TQueueProviderProps) {
  const { data, runMutation } = useAppData();
  const queuedSetups = data.queue.flatMap((entry) => {
    if (entry.userId !== data.currentUserId) return [];
    const setup = data.setups.find((item) => item.id === entry.setupId);
    return setup === undefined
      ? []
      : [{ setup, status: entry.status }];
  });

  const value: TQueueContext = {
    queuedSetups,
    getQueueEntry: (setupId) =>
      data.queue.find(
        (entry) =>
          entry.setupId === setupId && entry.userId === data.currentUserId,
      ) ?? null,
    saveToQueue: (setupId, status, callbacks) =>
      runMutation(
        setupApi.saveToQueue(setupId, status),
        callbacks,
        "Could not save this setup to Try Later.",
      ),
    changeQueueStatus: (setupId, status, callbacks) =>
      runMutation(
        setupApi.changeQueueStatus(setupId, status),
        callbacks,
        "Could not update the Try Later status.",
      ),
    removeFromQueue: (setupId, callbacks) =>
      runMutation(
        setupApi.removeFromQueue(setupId),
        callbacks,
        "Could not remove this setup from Try Later.",
      ),
  };

  return <QueueContext.Provider value={value}>{children}</QueueContext.Provider>;
}
