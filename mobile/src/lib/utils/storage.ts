import AsyncStorage from "@react-native-async-storage/async-storage";
const APP_DATA_KEY = "RICEDIT_APP_DATA";

export const loadHasSeenWalkthrough = async (): Promise<boolean> => {
  const data = await AsyncStorage.getItem(APP_DATA_KEY);
  if (!data) return false;
  const parsed: unknown = JSON.parse(data);
  const hasSeenWalkthrough =
    parsed !== null &&
    typeof parsed === "object" &&
    "hasSeenWalkthrough" in parsed &&
    parsed.hasSeenWalkthrough === true;
  await AsyncStorage.setItem(
    APP_DATA_KEY,
    JSON.stringify({ hasSeenWalkthrough }),
  );
  return hasSeenWalkthrough;
};

export const saveHasSeenWalkthrough = async (value: boolean): Promise<void> => {
  await AsyncStorage.setItem(
    APP_DATA_KEY,
    JSON.stringify({ hasSeenWalkthrough: value }),
  );
};
