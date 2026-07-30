import Constants from 'expo-constants';
import { AdEventType, InterstitialAd, TestIds } from 'react-native-google-mobile-ads';
import { recordAdImpression } from './impression';

/**
 * 네이티브 전면광고(interstitial) — **귀가 완료 후** 1회 노출용(웹 interstitialAd.ts 의도 이식).
 * 안전을 위해 길안내(주행) 중에는 절대 띄우지 않는다. 길안내 시작 시 [preloadInterstitial]로 미리 로드하고,
 * 도착(ArrivalComplete)에서 [showInterstitial]로 노출한다.
 *
 * 모든 AdMob 호출은 try/catch로 감싼다 — AdMob은 네이티브 모듈이라 Expo Go 등에선 미가용이며,
 * 그 경우/미준비/실패면 조용히 no-op 한다(사용자 흐름을 절대 막지 않는다).
 * admobInterstitialId가 비면 Google 공식 테스트 단위([TestIds.INTERSTITIAL])를 쓴다(NativeAdCard와 동일).
 */

const extra = (Constants.expoConfig?.extra ?? {}) as { admobInterstitialId?: string };
const AD_UNIT_ID: string = extra.admobInterstitialId && extra.admobInterstitialId.length > 0 ? extra.admobInterstitialId : TestIds.INTERSTITIAL;

let ad: InterstitialAd | null = null;
let loaded = false;
let showing = false;

function ensureAd(): InterstitialAd {
  if (ad) {
    return ad;
  }
  const created: InterstitialAd = InterstitialAd.createForAdRequest(AD_UNIT_ID, { requestNonPersonalizedAdsOnly: true });
  created.addAdEventListener(AdEventType.LOADED, () => {
    loaded = true;
  });
  created.addAdEventListener(AdEventType.CLOSED, () => {
    // 닫히면 다음 노출을 위해 다시 로드해 둔다.
    loaded = false;
    showing = false;
    try {
      created.load();
    } catch {
      // 미가용이면 무시.
    }
  });
  created.addAdEventListener(AdEventType.ERROR, () => {
    loaded = false;
  });
  ad = created;
  return created;
}

/** 길안내 시작 시 미리 로드 — 도착 시점에 준비돼 있게. 미가용/실패면 조용히 무시. */
export function preloadInterstitial(): void {
  try {
    const instance: InterstitialAd = ensureAd();
    if (!loaded) {
      instance.load();
    }
  } catch {
    // AdMob 미가용(Expo Go 등) — 광고 없이 진행.
  }
}

/** 준비돼 있으면 전면광고 노출. 미준비/미가용이면 no-op(흐름 비차단). 노출 시 임프레션 집계. */
export function showInterstitial(): void {
  try {
    if (loaded && ad && !showing) {
      showing = true;
      ad.show();
      recordAdImpression('interstitial');
    }
  } catch {
    showing = false;
  }
}
