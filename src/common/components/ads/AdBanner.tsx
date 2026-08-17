import { useState } from "react";
import { View } from "react-native";
import { getAdMob } from "../../lib/ads/admob";
import { recordAdImpression } from "../../lib/ads/impression";
import { AdPlacement } from "../../enums/ads";
import { resolveAdUnitId } from "../../lib/ads/adUnit";
import { ADMOB_BANNER_ID } from "../../lib/config";
import { styles } from "./AdBanner.styles";

/**
 * 앵커 배너(적응형) — 하단 탭 바로 위처럼 화면에 상시 붙는 좁은 띠에 쓴다.
 * 지면이 좁고 지도를 가리면 안 되는 자리라 네이티브 고급형 대신 배너를 쓴다(고급형은 도착 화면처럼
 * 세로로 여유 있는 카드 자리에 둔다). 광고가 들어오기 전·AdMob 모듈이 없는 빌드에서는 자리를 잡지 않는다.
 */
export function AdBanner() {
  const admob = getAdMob();
  const [loaded, setLoaded] = useState(false);

  if (!admob) {
    return null;
  }
  const adUnitId: string = resolveAdUnitId(ADMOB_BANNER_ID, admob.TestIds.BANNER);
  if (!adUnitId) {
    return null;
  }
  const { BannerAd, BannerAdSize } = admob;

  return (
    <View style={loaded ? styles.wrap : undefined}>
      <BannerAd
        unitId={adUnitId}
        size={BannerAdSize.ANCHORED_ADAPTIVE_BANNER}
        requestOptions={{ requestNonPersonalizedAdsOnly: true }}
        onAdLoaded={() => {
          setLoaded(true);
          recordAdImpression(AdPlacement.BANNER);
        }}
        onAdFailedToLoad={(error: Error) => {
          setLoaded(false);
          if (__DEV__) {
            // 광고는 조용히 실패해도 사용자 흐름에 지장이 없지만, 왜 안 나오는지는 개발 중에 보여야 한다.
            console.warn("[배너 광고] 로드 실패", error);
          }
        }}
      />
    </View>
  );
}
