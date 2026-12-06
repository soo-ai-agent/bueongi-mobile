import Constants, { ExecutionEnvironment } from "expo-constants";

export type AdMobModule = typeof import("react-native-google-mobile-ads");
export type AdMobLoad = { isAvailable: true; admob: AdMobModule } | { isAvailable: false };

const ADS_OFF: AdMobLoad = { isAvailable: false };
let cached: AdMobLoad = ADS_OFF;
let isLoaded: boolean = false;
let isInitialized: boolean = false;

function leaveAdsOff(): void {}

function isExpoGo(): boolean {
  return Constants.executionEnvironment === ExecutionEnvironment.StoreClient;
}

export function initializeAds(): void {
  if (isInitialized) {
    return;
  }
  isInitialized = true;
  const loaded: AdMobLoad = getAdMob();
  if (!loaded.isAvailable) {
    return;
  }
  void loaded.admob
    .default()
    .initialize()
    .catch(leaveAdsOff);
}

export function getAdMob(): AdMobLoad {
  if (isLoaded) {
    return cached;
  }
  isLoaded = true;
  if (isExpoGo()) {
    return ADS_OFF;
  }
  try {
    cached = { isAvailable: true, admob: require("react-native-google-mobile-ads") as AdMobModule };
  } catch {
    cached = ADS_OFF;
  }
  return cached;
}
