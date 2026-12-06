import type { ReactElement } from "react";
import { Text, View } from "react-native";
import { AdBannerLabel, AdBannerStatus } from "../../enums/ads";
import { useAdBanner, type AdBannerState } from "../../hooks/useAdBanner";
import { AD_REQUEST_OPTIONS } from "../../lib/ads/adRequest";
import type { AdMobModule } from "../../lib/ads/admob";
import { styles } from "./AdBanner.styles";

export function AdBanner(): ReactElement | null {
  const banner: AdBannerState = useAdBanner();

  switch (banner.status) {
    case AdBannerStatus.HIDDEN:
      return null;
    case AdBannerStatus.PLACEHOLDER:
      return (
        <View style={styles.fullWidthBand}>
          <View style={styles.placeholder}>
            <Text style={styles.placeholderText}>{AdBannerLabel.PLACEHOLDER}</Text>
          </View>
        </View>
      );
    case AdBannerStatus.AD: {
      const { BannerAd, BannerAdSize }: AdMobModule = banner.admob;
      return (
        <View style={banner.isLoaded ? styles.fullWidthBand : undefined}>
          {banner.isLoaded && (
            <View style={styles.labelRow}>
              <Text style={styles.label}>{AdBannerLabel.BADGE}</Text>
            </View>
          )}
          <View style={banner.isLoaded ? styles.frame : undefined}>
            <BannerAd
              unitId={banner.adUnitId}
              size={BannerAdSize.ANCHORED_ADAPTIVE_BANNER}
              requestOptions={AD_REQUEST_OPTIONS}
              onAdLoaded={banner.markLoaded}
              onAdFailedToLoad={banner.markLoadFailed}
            />
          </View>
        </View>
      );
    }
    default: {
      const unhandled: never = banner;
      return unhandled;
    }
  }
}
