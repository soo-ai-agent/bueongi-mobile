import { useState } from "react";
import { Text, View } from "react-native";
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
/** bottomInset: 하단 탭 바가 차지하는 높이 — 독 배경을 그 뒤까지 이어 한 덩어리로 보이게 한다. */
export function AdBanner({ bottomInset = 0 }: { bottomInset?: number }) {
  const admob = getAdMob();
  const [loaded, setLoaded] = useState(false);

  // Expo Go 에는 광고 네이티브 모듈이 없어 실제 광고가 뜰 수 없다. 개발 중에는 자리라도 보여
  // 레이아웃을 확인할 수 있게 하고(실광고로 오해하지 않게 문구를 적는다), 배포 빌드에서는 아무것도 그리지 않는다.
  if (!admob) {
    if (!__DEV__) {
      return null;
    }
    return (
      <View style={styles.dock}>
        <View style={styles.placeholder}>
          <Text style={styles.placeholderText}>광고 자리 · 실제 광고는 개발 빌드에서 표시돼요</Text>
        </View>
      </View>
    );
  }
  const adUnitId: string = resolveAdUnitId(ADMOB_BANNER_ID, admob.TestIds.BANNER);
  if (!adUnitId) {
    return null;
  }
  const { BannerAd, BannerAdSize } = admob;

  return (
    <View style={loaded ? [styles.dock, { paddingBottom: bottomInset }] : undefined}>
      {loaded && (
        <View style={styles.labelRow}>
          <Text style={styles.label}>광고</Text>
        </View>
      )}
      <View style={loaded ? styles.frame : undefined}>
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
    </View>
  );
}
