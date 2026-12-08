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

function loadAdMob(): AdMobLoad {
  if (isExpoGo()) {
    return ADS_OFF;
  }
  try {
    const admob: AdMobModule = require("react-native-google-mobile-ads") as AdMobModule;
    return { isAvailable: true, admob };
  } catch {
    return ADS_OFF;
  }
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
  cached = loadAdMob();
  return cached;
}
