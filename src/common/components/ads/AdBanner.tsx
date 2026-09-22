import { useState } from "react";
import { Text, View } from "react-native";
import { getAdMob } from "../../lib/ads/admob";
import { recordAdImpression } from "../../lib/ads/impression";
import { AdPlacement } from "../../enums/ads";
import { resolveAdUnitId } from "../../lib/ads/adUnit";
import { ADMOB_BANNER_ID } from "../../lib/config";
import { styles } from "./AdBanner.styles";

export function AdBanner() {
  const admob = getAdMob();
  const [loaded, setLoaded] = useState(false);

  // Expo Go 에는 광고 네이티브 모듈이 없다 — 개발 빌드는 자리 표시만, 배포 빌드는 그리지 않는다.
  if (!admob) {
    if (!__DEV__) {
      return null;
    }
    return (
      <View style={styles.band}>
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
    <View style={loaded ? styles.band : undefined}>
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
              console.warn("[배너 광고] 로드 실패", error);
            }
          }}
        />
      </View>
    </View>
  );
}
