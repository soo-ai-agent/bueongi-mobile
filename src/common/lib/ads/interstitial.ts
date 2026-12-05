import type { InterstitialAd } from "react-native-google-mobile-ads";
import { getAdMob } from "./admob";
import { pickAdUnitId } from "./adUnit";
import { ADMOB_INTERSTITIAL_ID } from "../config";

let ad: InterstitialAd | undefined;
let isLoaded = false;
let isShowing = false;
function ensureAd(): InterstitialAd | undefined {
  if (ad) {
    return ad;
  }
  const admob = getAdMob();
  if (!admob) {
    return undefined;
  }
  const adUnitId = pickAdUnitId(ADMOB_INTERSTITIAL_ID, admob.TestIds.INTERSTITIAL);
  if (!adUnitId) {
    return undefined;
  }
  const created = admob.InterstitialAd.createForAdRequest(adUnitId, {
    requestNonPersonalizedAdsOnly: true,
  });
  created.addAdEventListener(admob.AdEventType.LOADED, () => {
    isLoaded = true;
  });
  created.addAdEventListener(admob.AdEventType.CLOSED, () => {
    isLoaded = false;
    isShowing = false;
    try {
      created.load();
    } catch {
      return;
    }
  });
  created.addAdEventListener(admob.AdEventType.ERROR, () => {
    isLoaded = false;
  });
  ad = created;
  return created;
}
export function preloadInterstitial(): void {
  try {
    const instance = ensureAd();
    if (instance && !isLoaded) {
      instance.load();
    }
  } catch {
    return;
  }
}
export function showInterstitial(): void {
  try {
    if (isLoaded && ad && !isShowing) {
      isShowing = true;
      ad.show();
    }
  } catch {
    isShowing = false;
  }
}
