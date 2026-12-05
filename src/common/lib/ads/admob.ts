import Constants, { ExecutionEnvironment } from "expo-constants";

export type AdMobModule = typeof import("react-native-google-mobile-ads");
let cached: AdMobModule | undefined;
let isLoaded: boolean = false;
let isInitialized: boolean = false;

function leaveAdsOff(): void {}

function isExpoGo(): boolean {
  return Constants.executionEnvironment === ExecutionEnvironment.StoreClient;
}
/** Google Mobile Ads 는 초기화 전에는 광고를 내려주지 않는다. */
export function initializeAds(): void {
  if (isInitialized) {
    return;
  }
  isInitialized = true;
  const admob: AdMobModule | undefined = getAdMob();
  if (!admob) {
    return;
  }
  void admob
    .default()
    .initialize()
    .catch(leaveAdsOff);
}

export function getAdMob(): AdMobModule | undefined {
  if (isLoaded) {
    return cached;
  }
  isLoaded = true;
  if (isExpoGo()) {
    return undefined;
  }
  try {
    cached = require("react-native-google-mobile-ads") as AdMobModule;
  } catch {
    cached = undefined;
  }
  return cached;
}
