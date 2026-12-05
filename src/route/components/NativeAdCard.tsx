import { useEffect, useState } from "react";
import { Image, Text, View } from "react-native";
import type { NativeAd } from "react-native-google-mobile-ads";
import { getAdMob, type AdMobModule } from "../../common/lib/ads/admob";
import { pickAdUnitId } from "../../common/lib/ads/adUnit";
import { createStyles } from "./NativeAdCard.styles";
import { useStyles } from "../../common/lib/theme";
export function NativeAdCard({ admobNativeId }: { admobNativeId: string }) {
  const styles = useStyles(createStyles);
  const admob: AdMobModule | undefined = getAdMob();
  let adUnitId: string = "";
  if (admob) {
    adUnitId = pickAdUnitId(admobNativeId, admob.TestIds.NATIVE);
  }
  const [nativeAd, setNativeAd] = useState<NativeAd>();

  useEffect(() => {
    if (!admob || adUnitId.length === 0) {
      return;
    }
    let isCancelled: boolean = false;
    admob.NativeAd.createForAdRequest(adUnitId, {
      requestNonPersonalizedAdsOnly: true,
    })
      .then((ad) => {
        if (isCancelled) {
          ad.destroy();
          return;
        }
        setNativeAd(ad);
      })
      .catch(() => {});
    return () => {
      isCancelled = true;
      setNativeAd((current) => {
        current?.destroy();
        return undefined;
      });
    };
  }, [admob, adUnitId]);

  // AdMob 모듈이 없는 빌드(Expo Go)나 광고 단위 미설정(배포)에서는 빈 지면도 잡지 않는다.
  if (!admob || !adUnitId) {
    return <></>;
  }
  if (!nativeAd) {
    return <View style={styles.reserved} />;
  }

  const { NativeAdView, NativeAsset, NativeAssetType, NativeMediaView } = admob;

  // 여백·테두리를 NativeAdView 에 주면 iOS 가 내용을 한 번 더 밀어 광고 영역 밖으로 나간다.
  return (
    <NativeAdView nativeAd={nativeAd}>
      <View style={styles.card}>
        <View style={styles.header}>
          <Text style={styles.badge}>광고</Text>
          {nativeAd.advertiser && <Text style={styles.advertiser}>{nativeAd.advertiser}</Text>}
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
      </View>
    </NativeAdView>
  );
}
