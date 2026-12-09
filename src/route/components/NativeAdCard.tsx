import type { ReactElement } from "react";
import { Image, Text, View } from "react-native";
import type { AdMobModule } from "../../common/lib/ads/admob";
import { NativeAdLabel, NativeAdStatus } from "../enums/nativeAd";
import { useNativeAd } from "../hooks/useNativeAd";
import type { NativeAdState } from "../hooks/useNativeAd";
import { styles } from "./NativeAdCard.styles";

export function NativeAdCard(): ReactElement {
  const ad: NativeAdState = useNativeAd();

  switch (ad.status) {
    case NativeAdStatus.UNAVAILABLE:
      return <></>;
    case NativeAdStatus.LOADING:
      return <View style={styles.adSpace} />;
    case NativeAdStatus.LOADED: {
      const { NativeAdView, NativeAsset, NativeAssetType }: AdMobModule = ad.admob;
      const iconUrl: string = ad.nativeAd.icon?.url ?? "";

      return (
        <NativeAdView nativeAd={ad.nativeAd}>
          <View style={styles.cardInsideAdView}>
            {iconUrl !== "" ? (
              <NativeAsset assetType={NativeAssetType.ICON}>
                <Image source={{ uri: iconUrl }} style={styles.icon} />
              </NativeAsset>
            ) : (
              <></>
            )}
            <View style={styles.textColumn}>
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
                  <Text style={styles.body} numberOfLines={1}>
                    {ad.nativeAd.body}
                  </Text>
                </NativeAsset>
              ) : (
                <></>
              )}
            </View>
            {ad.nativeAd.callToAction ? (
              <NativeAsset assetType={NativeAssetType.CALL_TO_ACTION}>
                <View style={styles.adButton}>
                  <Text style={styles.adButtonText}>{ad.nativeAd.callToAction}</Text>
                </View>
              </NativeAsset>
            ) : (
              <></>
            )}
          </View>
        </NativeAdView>
      );
    }
    default: {
      const missed: never = ad;
      return missed;
    }
  }
}
