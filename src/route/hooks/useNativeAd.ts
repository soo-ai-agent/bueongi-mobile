import { useEffect, useState } from "react";
import type { NativeAd } from "react-native-google-mobile-ads";
import { getAdMob } from "../../common/lib/ads/admob";
import type { AdMobModule } from "../../common/lib/ads/admob";
import { pickAdUnitId } from "../../common/lib/ads/adUnit";
import { NativeAdStatus } from "../enums/nativeAd";

type NativeAdLoad =
  | { status: NativeAdStatus.UNAVAILABLE }
  | { status: NativeAdStatus.LOADING }
  | { status: NativeAdStatus.LOADED; nativeAd: NativeAd };

export type NativeAdState =
  | { status: NativeAdStatus.UNAVAILABLE }
  | { status: NativeAdStatus.LOADING }
  | { status: NativeAdStatus.LOADED; nativeAd: NativeAd; admob: AdMobModule };

const UNAVAILABLE: { status: NativeAdStatus.UNAVAILABLE } = { status: NativeAdStatus.UNAVAILABLE };
const LOADING: { status: NativeAdStatus.LOADING } = { status: NativeAdStatus.LOADING };

export function useNativeAd(admobNativeId: string): NativeAdState {
  const admob: AdMobModule | undefined = getAdMob();
  const adUnitId: string = admob ? pickAdUnitId(admobNativeId, admob.TestIds.NATIVE) : "";
  const [load, setLoad] = useState<NativeAdLoad>(LOADING);

  useEffect(() => {
    if (!admob || adUnitId === "") {
      return;
    }
    let isCancelled: boolean = false;
    let destroyAd: () => void = (): void => {};
    admob.NativeAd.createForAdRequest(adUnitId, { requestNonPersonalizedAdsOnly: true })
      .then((nativeAd) => {
        if (isCancelled) {
          nativeAd.destroy();
          return;
        }
        destroyAd = (): void => nativeAd.destroy();
        setLoad({ status: NativeAdStatus.LOADED, nativeAd });
      })
      .catch(() => {
        if (!isCancelled) {
          setLoad(UNAVAILABLE);
        }
      });
    return () => {
      isCancelled = true;
      destroyAd();
      setLoad(LOADING);
    };
  }, [admob, adUnitId]);

  if (!admob || adUnitId === "" || load.status === NativeAdStatus.UNAVAILABLE) {
    return UNAVAILABLE;
  }
  if (load.status === NativeAdStatus.LOADING) {
    return LOADING;
  }
  return { status: NativeAdStatus.LOADED, nativeAd: load.nativeAd, admob };
}
