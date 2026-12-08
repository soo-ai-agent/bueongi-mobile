import type { InterstitialAd, RequestOptions } from "react-native-google-mobile-ads";
import { getAdRequestOptions } from "../../common/lib/ads/adRequest";
import { getAdMob, type AdMobLoad, type AdMobModule } from "../../common/lib/ads/admob";
import { pickAdUnitId } from "../../common/lib/ads/adUnit";
import { ADMOB_INTERSTITIAL_ID } from "../../common/lib/config";

type CreatedAd = { isCreated: true; interstitial: InterstitialAd } | { isCreated: false };

const NOT_CREATED: CreatedAd = { isCreated: false };

let ad: CreatedAd = NOT_CREATED;
let isLoaded: boolean = false;
let isShowing: boolean = false;

function endShowing(): void {
  isShowing = false;
}

function watchAdEvents(created: InterstitialAd, admob: AdMobModule): void {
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
    isShowing = false;
  });
}

function getOrMakeAd(): CreatedAd {
  if (ad.isCreated) {
    return ad;
  }

  const admobLoad: AdMobLoad = getAdMob();
  if (!admobLoad.isAvailable) {
    return NOT_CREATED;
  }
  const admob: AdMobModule = admobLoad.admob;
  const adUnitId: string = pickAdUnitId(ADMOB_INTERSTITIAL_ID, admob.TestIds.INTERSTITIAL);
  if (adUnitId === "") {
    return NOT_CREATED;
  }

  const options: RequestOptions = getAdRequestOptions();
  const created: InterstitialAd = admob.InterstitialAd.createForAdRequest(adUnitId, options);
  watchAdEvents(created, admob);
  ad = { isCreated: true, interstitial: created };
  return ad;
}

export function loadInterstitial(): void {
  try {
    const instance: CreatedAd = getOrMakeAd();
    if (instance.isCreated && !isLoaded) {
      instance.interstitial.load();
    }
  } catch {
    return;
  }
}

export function showInterstitial(): void {
  try {
    if (isLoaded && ad.isCreated && !isShowing) {
      isShowing = true;
      void ad.interstitial.show().catch(endShowing);
    }
  } catch {
    endShowing();
  }
}
