import Constants from 'expo-constants';
import type { InterstitialAd } from 'react-native-google-mobile-ads';
import { getAdMob, type AdMobModule } from './admob';
import { recordAdImpression } from './impression';

/**
 * 네이티브 전면광고(interstitial) — **귀가 완료 후** 1회 노출용(웹 interstitialAd.ts 의도 이식).
 * 안전을 위해 길안내(주행) 중에는 절대 띄우지 않는다. 길안내 시작 시 [preloadInterstitial]로 미리 로드하고,
 * 도착(ArrivalComplete)에서 [showInterstitial]로 노출한다.
 *
 * AdMob 모듈은 [getAdMob]으로만 접근한다 — 정적 import 하면 네이티브 미탑재 런타임(Expo Go)에서
 * 로드 시점에 throw 해 앱이 죽는다. 미가용/미준비/실패면 조용히 no-op 한다(사용자 흐름을 절대 막지 않는다).
 * admobInterstitialId가 비면 Google 공식 테스트 단위(TestIds.INTERSTITIAL)를 쓴다(NativeAdCard와 동일).
 */

const extra = (Constants.expoConfig?.extra ?? {}) as { admobInterstitialId?: string };

let ad: InterstitialAd | null = null;
let loaded: boolean = false;
let showing: boolean = false;

/** 광고 인스턴스를 만들어 둔다. AdMob 미가용이면 null(호출부가 건너뛴다). */
function ensureAd(): InterstitialAd | null {
  if (ad) {
    return ad;
  }
  const admob: AdMobModule | null = getAdMob();
  if (!admob) {
    return null;
  }
  const adUnitId: string =
    extra.admobInterstitialId && extra.admobInterstitialId.length > 0 ? extra.admobInterstitialId : admob.TestIds.INTERSTITIAL;
  const created: InterstitialAd = admob.InterstitialAd.createForAdRequest(adUnitId, { requestNonPersonalizedAdsOnly: true });
  created.addAdEventListener(admob.AdEventType.LOADED, () => {
    loaded = true;
  });
  created.addAdEventListener(admob.AdEventType.CLOSED, () => {
    // 닫히면 다음 노출을 위해 다시 로드해 둔다.
    loaded = false;
    showing = false;
    try {
      created.load();
    } catch {
      // 미가용이면 무시.
    }
  });
  created.addAdEventListener(admob.AdEventType.ERROR, () => {
    loaded = false;
  });
  ad = created;
  return created;
}

/** 길안내 시작 시 미리 로드 — 도착 시점에 준비돼 있게. 미가용/실패면 조용히 무시. */
export function preloadInterstitial(): void {
  try {
    const instance: InterstitialAd | null = ensureAd();
    if (instance && !loaded) {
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
