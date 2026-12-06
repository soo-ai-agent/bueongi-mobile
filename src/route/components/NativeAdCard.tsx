import type { ReactElement } from "react";
import { Image, Text, View } from "react-native";
import type { NativeAd } from "react-native-google-mobile-ads";
import type { AdMobModule } from "../../common/lib/ads/admob";
import { NativeAdLabel, NativeAdStatus } from "../enums/nativeAd";
import { useNativeAd } from "../hooks/useNativeAd";
import type { NativeAdState } from "../hooks/useNativeAd";
import { styles } from "./NativeAdCard.styles";

export function NativeAdCard({ admobNativeId }: { admobNativeId: string }): ReactElement {
  const ad: NativeAdState = useNativeAd(admobNativeId);

  if (ad.status === NativeAdStatus.UNAVAILABLE) {
    return <></>;
  }
  if (ad.status === NativeAdStatus.LOADING) {
    return <View style={styles.reserved} />;
  }

  const { nativeAd, admob }: { nativeAd: NativeAd; admob: AdMobModule } = ad;
  const { NativeAdView, NativeAsset, NativeAssetType, NativeMediaView }: AdMobModule = admob;

  return (
    <NativeAdView nativeAd={nativeAd}>
      <View style={styles.cardInsideAdView}>
        <View style={styles.header}>
          <Text style={styles.badge}>{NativeAdLabel.BADGE}</Text>
          {nativeAd.advertiser ? <Text style={styles.advertiser}>{nativeAd.advertiser}</Text> : <></>}
        </View>

        <View style={styles.row}>
          {nativeAd.icon?.url ? (
            <NativeAsset assetType={NativeAssetType.ICON}>
              <Image source={{ uri: nativeAd.icon.url }} style={styles.icon} />
            </NativeAsset>
          ) : (
            <></>
          )}
          <View style={styles.textCol}>
            <NativeAsset assetType={NativeAssetType.HEADLINE}>
              <Text style={styles.headline} numberOfLines={1}>
                {nativeAd.headline}
              </Text>
            </NativeAsset>
            {nativeAd.body ? (
              <NativeAsset assetType={NativeAssetType.BODY}>
                <Text style={styles.body} numberOfLines={2}>
                  {nativeAd.body}
                </Text>
              </NativeAsset>
            ) : (
              <></>
            )}
          </View>
        </View>

        <NativeMediaView style={styles.media} />

        {nativeAd.callToAction ? (
          <NativeAsset assetType={NativeAssetType.CALL_TO_ACTION}>
            <View style={styles.cta}>
              <Text style={styles.ctaText}>{nativeAd.callToAction}</Text>
            </View>
          </NativeAsset>
        ) : (
          <></>
        )}
      </View>
    </NativeAdView>
  );
}
