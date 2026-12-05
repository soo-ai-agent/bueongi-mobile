import type { ReactElement } from "react";
import { Text, View } from "react-native";
import { AdBannerStatus } from "../../enums/ads";
import { useAdBanner, type AdBannerState } from "../../hooks/useAdBanner";
import type { AdMobModule } from "../../lib/ads/admob";
import { styles } from "./AdBanner.styles";

export function AdBanner(): ReactElement | null {
  const banner: AdBannerState = useAdBanner();

  if (banner.status === AdBannerStatus.HIDDEN) {
    return null;
  }
  if (banner.status === AdBannerStatus.PLACEHOLDER) {
    return (
      <View style={styles.fullWidthBand}>
        <View style={styles.placeholder}>
          <Text style={styles.placeholderText}>광고 자리 · 실제 광고는 개발 빌드에서 표시돼요</Text>
        </View>
      </View>
    );
  }
  const { BannerAd, BannerAdSize }: AdMobModule = banner.admob;

  return (
    <View style={banner.isLoaded ? styles.fullWidthBand : undefined}>
      {banner.isLoaded && (
        <View style={styles.labelRow}>
          <Text style={styles.label}>광고</Text>
        </View>
      )}
      <View style={banner.isLoaded ? styles.frame : undefined}>
        <BannerAd
          unitId={banner.adUnitId}
          size={BannerAdSize.ANCHORED_ADAPTIVE_BANNER}
          requestOptions={{ requestNonPersonalizedAdsOnly: true }}
          onAdLoaded={banner.markLoaded}
          onAdFailedToLoad={banner.markLoadFailed}
        />
      </View>
    </View>
  );
}
