import type { ReactElement } from "react";
import { Image, Text, View } from "react-native";
import type { AdMobModule } from "../../common/lib/ads/admob";
import { NativeAdLabel, NativeAdStatus } from "../enums/nativeAd";
import { useNativeAd } from "../hooks/useNativeAd";
import type { NativeAdState } from "../hooks/useNativeAd";
import { styles } from "./NativeAdCard.styles";

export function NativeAdCard(): ReactElement | null {
  const ad: NativeAdState = useNativeAd();

  switch (ad.status) {
    case NativeAdStatus.UNAVAILABLE:
      return null;
    case NativeAdStatus.LOADING:
      return <View style={styles.reserved} />;
    case NativeAdStatus.LOADED: {
      const { NativeAdView, NativeAsset, NativeAssetType, NativeMediaView }: AdMobModule = ad.admob;
      return (
        <NativeAdView nativeAd={ad.nativeAd}>
          <View style={styles.cardInsideAdView}>
            <View style={styles.row}>
              {ad.nativeAd.icon?.url ? (
                <NativeAsset assetType={NativeAssetType.ICON}>
                  <Image source={{ uri: ad.nativeAd.icon.url }} style={styles.icon} />
                </NativeAsset>
              ) : null}
              <View style={styles.textCol}>
                <View style={styles.headlineRow}>
                  <Text style={styles.badge}>{NativeAdLabel.BADGE}</Text>
                  <NativeAsset assetType={NativeAssetType.HEADLINE}>
                    <Text style={styles.headline} numberOfLines={1}>
                      {ad.nativeAd.headline}
                    </Text>
                  </NativeAsset>
                </View>
                {ad.nativeAd.body ? (
                  <NativeAsset assetType={NativeAssetType.BODY}>
                    <Text style={styles.body} numberOfLines={2}>
                      {ad.nativeAd.body}
                    </Text>
                  </NativeAsset>
                ) : null}
                {ad.nativeAd.advertiser ? <Text style={styles.advertiser}>{ad.nativeAd.advertiser}</Text> : null}
              </View>
              {ad.nativeAd.callToAction ? (
                <NativeAsset assetType={NativeAssetType.CALL_TO_ACTION}>
                  <View style={styles.cta}>
                    <Text style={styles.ctaText}>{ad.nativeAd.callToAction}</Text>
                  </View>
                </NativeAsset>
              ) : null}
            </View>

            <NativeMediaView style={styles.media} />
          </View>
        </NativeAdView>
      );
    }
    default: {
      const unhandled: never = ad;
      return unhandled;
    }
  }
}
