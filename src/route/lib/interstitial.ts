import type { InterstitialAd } from "react-native-google-mobile-ads";
import { getAdMob } from "./admob";
import { resolveAdUnitId } from "./adUnit";
import { recordAdImpression } from "./impression";
import { ADMOB_INTERSTITIAL_ID } from "../../common/lib/config";
import { AdPlacement } from "../enums/ads";

let ad: InterstitialAd | undefined;
let loaded: boolean = false;
let showing: boolean = false;
function ensureAd(): InterstitialAd | undefined {
  if (ad) {
    return ad;
  }
  const admob = getAdMob();
  if (!admob) {
    return undefined;
  }
  const adUnitId: string = resolveAdUnitId(ADMOB_INTERSTITIAL_ID, admob.TestIds.INTERSTITIAL);
  if (!adUnitId) {
    return undefined;
  }
  const created: InterstitialAd = admob.InterstitialAd.createForAdRequest(adUnitId, {
    requestNonPersonalizedAdsOnly: true,
  });
  created.addAdEventListener(admob.AdEventType.LOADED, () => {
    loaded = true;
  });
  created.addAdEventListener(admob.AdEventType.CLOSED, () => {
    loaded = false;
    showing = false;
    try {
      created.load();
    } catch {
      return;
    }
  });
  created.addAdEventListener(admob.AdEventType.ERROR, () => {
    loaded = false;
  });
  ad = created;
  return created;
}
export function preloadInterstitial(): void {
  try {
    const instance = ensureAd();
    if (instance && !loaded) {
      instance.load();
    }
  } catch {
    return;
  }
}
export function showInterstitial(): void {
  try {
    if (loaded && ad && !showing) {
      showing = true;
      ad.show();
      recordAdImpression(AdPlacement.INTERSTITIAL);
    }
  } catch {
    showing = false;
  }
}
