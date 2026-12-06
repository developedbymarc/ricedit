import AsyncStorage from "@react-native-async-storage/async-storage";
import { randomUUID } from "expo-crypto"

import { createMockAppData } from "@/data/mockData";
import type { TAppData } from "@/data/types";

const APP_DATA_KEY = "RICEDIT_APP_DATA";

export const uuid = randomUUID;

const reset = async (): Promise<TAppData> => {
  const initialData = createMockAppData();
  await saveAppData(initialData);
  return initialData;
}

export const loadAppData = async (): Promise<TAppData> => {
  const data = await AsyncStorage.getItem(APP_DATA_KEY);
  if (data === null) {
    return await reset();
  };

  const appData = JSON.parse(data) as TAppData;
  const needsReportMigration = appData.reports.some(
    (report) =>
      typeof report.note !== "string" || typeof report.createdAt !== "number",
  );

  if (!needsReportMigration) return appData;

  const migrationTime = Date.now();
  const migratedData: TAppData = {
    ...appData,
    reports: appData.reports.map((report, index) => ({
      ...report,
      note: typeof report.note === "string" ? report.note : "",
      createdAt:
        typeof report.createdAt === "number"
          ? report.createdAt
          : migrationTime - (appData.reports.length - index),
    })),
  };

  await AsyncStorage.setItem(APP_DATA_KEY, JSON.stringify(migratedData));
  return migratedData;
};

/**
 * Best used for batched operations
 */
export const saveAppData = async (data: TAppData): Promise<void> => {
  await AsyncStorage.setItem(APP_DATA_KEY, JSON.stringify(data));
}

/**
 * Best used for single save operations
 */
export const saveData = async <T extends keyof TAppData>(repo: T, data: TAppData[T]): Promise<void> => {
  const appData = await loadAppData();
  appData[repo] = data;
  await saveAppData(appData);
}
