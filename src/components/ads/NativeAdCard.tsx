import { useEffect, useState } from "react";
import { Image, Text, View } from "react-native";
import type { NativeAd } from "react-native-google-mobile-ads";
import { getAdMob } from "../../lib/ads/ads/admob";
import { recordAdImpression } from "../../lib/ads/ads/impression";
import { styles } from "./NativeAdCard.styles";
import { AdPlacement } from "../../enums/ads/ads";
export function NativeAdCard({ admobNativeId }: { admobNativeId: string }) {
  const admob = getAdMob();
  const adUnitId: string =
    admobNativeId && admobNativeId.length > 0
      ? admobNativeId
      : (admob?.TestIds.NATIVE ?? "");
  const [nativeAd, setNativeAd] = useState<NativeAd>();

  useEffect(() => {
    if (!admob || adUnitId.length === 0) {
      return;
    }
    let cancelled: boolean = false;
    admob.NativeAd.createForAdRequest(adUnitId, {
      requestNonPersonalizedAdsOnly: true,
    })
      .then((ad) => {
        if (cancelled) {
          ad.destroy();
          return;
        }
        setNativeAd(ad);
        recordAdImpression(AdPlacement.NATIVE);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
      setNativeAd((current) => {
        current?.destroy();
        return undefined;
      });
    };
  }, [admob, adUnitId]);

  // AdMob 모듈이 없는 빌드(Expo Go 등)에서는 광고가 들어올 일이 없으니 빈 지면도 잡지 않는다.
  if (!admob) {
    return <></>;
  }
  if (!nativeAd) {
    return <View style={styles.reserved} />;
  }

  const { NativeAdView, NativeAsset, NativeAssetType, NativeMediaView } = admob;

  return (
    <NativeAdView nativeAd={nativeAd} style={styles.card}>
      <View style={styles.header}>
        <Text style={styles.badge}>광고</Text>
        {nativeAd.advertiser && (
          <Text style={styles.advertiser}>{nativeAd.advertiser}</Text>
        )}
      </View>

      <View style={styles.row}>
        {nativeAd.icon?.url && (
          <NativeAsset assetType={NativeAssetType.ICON}>
            <Image source={{ uri: nativeAd.icon.url }} style={styles.icon} />
          </NativeAsset>
        )}
        <View style={styles.textCol}>
          <NativeAsset assetType={NativeAssetType.HEADLINE}>
            <Text style={styles.headline} numberOfLines={1}>
              {nativeAd.headline}
            </Text>
          </NativeAsset>
          {nativeAd.body && (
            <NativeAsset assetType={NativeAssetType.BODY}>
              <Text style={styles.body} numberOfLines={2}>
                {nativeAd.body}
              </Text>
            </NativeAsset>
          )}
        </View>
      </View>

      <NativeMediaView style={styles.media} />

      {nativeAd.callToAction && (
        <NativeAsset assetType={NativeAssetType.CALL_TO_ACTION}>
          <View style={styles.cta}>
            <Text style={styles.ctaText}>{nativeAd.callToAction}</Text>
          </View>
        </NativeAsset>
      )}
    </NativeAdView>
  );
}
