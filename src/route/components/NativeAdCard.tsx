import { useEffect, useState } from "react";
import type { ReactElement } from "react";
import { Image, Text, View } from "react-native";
import type { NativeAd } from "react-native-google-mobile-ads";
import { getAdMob } from "../../common/lib/ads/admob";
import type { AdMobModule } from "../../common/lib/ads/admob";
import { pickAdUnitId } from "../../common/lib/ads/adUnit";
import { styles } from "./NativeAdCard.styles";

export function NativeAdCard({ admobNativeId }: { admobNativeId: string }): ReactElement {
  const admob: AdMobModule | undefined = getAdMob();
  let adUnitId: string = "";
  if (admob) {
    adUnitId = pickAdUnitId(admobNativeId, admob.TestIds.NATIVE);
  }
  const [nativeAd, setNativeAd] = useState<NativeAd | undefined>(undefined);
  const [hasLoadFailed, setHasLoadFailed] = useState<boolean>(false);

  useEffect(() => {
    if (!admob || adUnitId === "") {
      return;
    }
    let isCancelled: boolean = false;
    let loadedAd: NativeAd | undefined = undefined;
    admob.NativeAd.createForAdRequest(adUnitId, {
      requestNonPersonalizedAdsOnly: true,
    })
      .then((ad) => {
        if (isCancelled) {
          ad.destroy();
          return;
        }
        loadedAd = ad;
        setNativeAd(ad);
      })
      .catch(() => {
        if (!isCancelled) {
          setHasLoadFailed(true);
        }
      });
    return () => {
      isCancelled = true;
      loadedAd?.destroy();
      setNativeAd(undefined);
      setHasLoadFailed(false);
    };
  }, [admob, adUnitId]);

  if (!admob || adUnitId === "" || hasLoadFailed) {
    return <></>;
  }
  if (!nativeAd) {
    return <View style={styles.reserved} />;
  }

  const { NativeAdView, NativeAsset, NativeAssetType, NativeMediaView }: AdMobModule = admob;

  return (
    <NativeAdView nativeAd={nativeAd}>
      <View style={styles.cardInsideAdView}>
        <View style={styles.header}>
          <Text style={styles.badge}>광고</Text>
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
