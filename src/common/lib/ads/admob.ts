import Constants, { ExecutionEnvironment } from "expo-constants";

export type AdMobModule = typeof import("react-native-google-mobile-ads");
let cached: AdMobModule | undefined;
let loaded = false;
let initialized = false;
function isExpoGo(): boolean {
  return Constants.executionEnvironment === ExecutionEnvironment.StoreClient;
}
/**
 * SDK 초기화 — Google Mobile Ads 는 초기화 전에는 광고를 내려주지 않는다.
 * 이 호출이 없어 홈 배너가 영영 비어 있었다. 앱 시작 시 한 번만 부른다(실패는 삼킨다 — 광고는
 * 앱 기능이 아니므로 사용자 흐름을 막지 않는다).
 */
export function initializeAds(): void {
  if (initialized) {
    return;
  }
  initialized = true;
  const admob = getAdMob();
  if (!admob) {
    return;
  }
  void admob
    .default()
    .initialize()
    .catch(() => {});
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
