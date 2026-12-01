import { createContext, useContext, type ReactNode } from "react";

import type { TReport, TDistro, TVerdict } from "@/data/types";
import * as setupApi from "@/lib/api/setup";
import { useAppData } from "@/context/AppDataContext";
import type { TActionCallbacks } from "@/context/types";

export type TReportsContext = {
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
};

const ReportsContext = createContext<TReportsContext | null>(null);

export function useReports(): TReportsContext {
  const value = useContext(ReportsContext);
  if (value === null) {
    throw new Error("useReports must be used inside AppProvider");
  }
  return value;
}

type TReportsProviderProps = { children: ReactNode };

export function ReportsProvider({ children }: TReportsProviderProps) {
  const { data, runMutation } = useAppData();

  const value: TReportsContext = {
    getReportsForSetup: (setupId) =>
      data.reports.filter((report) => report.setupId === setupId),
    addReport: (setupId, distro, verdict, callbacks) =>
      runMutation(
        setupApi.addReport(setupId, distro, verdict),
        callbacks,
        "Could not save your compatibility report.",
      ),
  };

  return (
    <ReportsContext.Provider value={value}>{children}</ReportsContext.Provider>
  );
}
