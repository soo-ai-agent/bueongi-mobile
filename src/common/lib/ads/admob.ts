import Constants, { ExecutionEnvironment } from "expo-constants";

export type AdMobModule = typeof import("react-native-google-mobile-ads");
export type AdMobLoad = { isAvailable: true; admob: AdMobModule } | { isAvailable: false };

const ADS_OFF: AdMobLoad = { isAvailable: false };
let last: AdMobLoad = ADS_OFF;
let isLoaded: boolean = false;
let isStarted: boolean = false;

function keepAdsOff(): void {}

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

export function startAds(): void {
  if (isStarted) {
    return;
  }
  isStarted = true;

  const loaded: AdMobLoad = getAdMob();
  if (!loaded.isAvailable) {
    return;
  }

  void loaded.admob
    .default()
    .initialize()
    .catch(keepAdsOff);
}

export function getAdMob(): AdMobLoad {
  if (isLoaded) {
    return last;
  }
  isLoaded = true;
  last = loadAdMob();
  return last;
}
