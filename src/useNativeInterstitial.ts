import { useCallback, useEffect, useRef } from 'react';
import mobileAds, { AdEventType, InterstitialAd, TestIds } from 'react-native-google-mobile-ads';

/**
 * 네이티브 AdMob 전면광고 컨트롤러(Expo 래퍼 전용).
 *
 * 웹앱(WebView)이 `{ type: 'interstitial:show' }`를 보내면 [request]가 호출된다. 광고가 준비돼 있으면
 * 실제 전면광고를 노출하고, 준비 전이면 흐름을 막지 않도록 즉시 [onDismissed]를 호출한다. 광고가 닫히면
 * 다음 광고를 미리 로드하고 [onDismissed]를 호출한다(웹이 홈 이동 등 후속 동작을 잇는다).
 *
 * `admobInterstitialId`가 비어 있으면 Google 공식 **테스트 광고 단위**([TestIds.INTERSTITIAL])를 쓴다 —
 * 실제 계정/수익화 연결 없이도 전면광고가 뜬다. 실서비스는 app.json extra.admobInterstitialId 에 실 단위 ID를 넣는다.
 */
export function useNativeInterstitial(admobInterstitialId: string, onDismissed: () => void) {
  const adUnitId = admobInterstitialId && admobInterstitialId.length > 0 ? admobInterstitialId : TestIds.INTERSTITIAL;
  const interstitialRef = useRef<InterstitialAd | null>(null);
  const loadedRef = useRef(false);
  const onDismissedRef = useRef(onDismissed);
  onDismissedRef.current = onDismissed;

  useEffect(() => {
    void mobileAds().initialize();
    const interstitial = InterstitialAd.createForAdRequest(adUnitId, { requestNonPersonalizedAdsOnly: true });
    interstitialRef.current = interstitial;

    const unsubLoaded = interstitial.addAdEventListener(AdEventType.LOADED, () => {
      loadedRef.current = true;
    });
    const unsubClosed = interstitial.addAdEventListener(AdEventType.CLOSED, () => {
      loadedRef.current = false;
      interstitial.load(); // 다음 노출을 위해 미리 로드
      onDismissedRef.current();
    });
    const unsubError = interstitial.addAdEventListener(AdEventType.ERROR, () => {
      loadedRef.current = false;
    });

    interstitial.load();
    return () => {
      unsubLoaded();
      unsubClosed();
      unsubError();
      interstitialRef.current = null;
    };
  }, [adUnitId]);

  /** 웹의 노출 요청 처리. 준비돼 있으면 광고를 띄우고, 아니면 즉시 onDismissed로 흐름을 잇는다. */
  const request = useCallback(() => {
    if (loadedRef.current && interstitialRef.current) {
      interstitialRef.current.show();
    } else {
      onDismissedRef.current();
    }
  }, []);

  return { request };
}
