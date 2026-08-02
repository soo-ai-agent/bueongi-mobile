import Constants, { ExecutionEnvironment } from "expo-constants";

export type AdMobModule = typeof import("react-native-google-mobile-ads");
let cached: AdMobModule | undefined;
let loaded = false;
function isExpoGo(): boolean {
  return Constants.executionEnvironment === ExecutionEnvironment.StoreClient;
}
export function getAdMob(): AdMobModule | undefined {
  if (loaded) {
    return cached;
  }
  loaded = true;
  if (isExpoGo()) {
    return cached;
  }
  try {
    cached = require("react-native-google-mobile-ads") as AdMobModule;
  } catch {
    cached = undefined;
  }
  return cached;
}
