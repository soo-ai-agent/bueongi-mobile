import { useEffect, useState } from "react";
import type { NativeAd, RequestOptions } from "react-native-google-mobile-ads";
import { getAdRequestOptions } from "../../common/lib/ads/adRequest";
import { getAdMob } from "../../common/lib/ads/admob";
import type { AdMobLoad, AdMobModule } from "../../common/lib/ads/admob";
import { pickAdUnitId } from "../../common/lib/ads/adUnit";
import { ADMOB_NATIVE_ID } from "../../common/lib/config";
import { NativeAdStatus } from "../enums/nativeAd";

export type NativeAdState =
  | { status: NativeAdStatus.UNAVAILABLE }
  | { status: NativeAdStatus.LOADING }
  | { status: NativeAdStatus.LOADED; nativeAd: NativeAd; admob: AdMobModule };

type NativeAdSource = { isAvailable: true; admob: AdMobModule; adUnitId: string } | { isAvailable: false };

const UNAVAILABLE: NativeAdState = { status: NativeAdStatus.UNAVAILABLE };
const LOADING: NativeAdState = { status: NativeAdStatus.LOADING };

function findNativeAdSource(): NativeAdSource {
  const loaded: AdMobLoad = getAdMob();
  if (!loaded.isAvailable) {
    return { isAvailable: false };
  }
  const admob: AdMobModule = loaded.admob;
  const adUnitId: string = pickAdUnitId(ADMOB_NATIVE_ID, admob.TestIds.NATIVE);
  if (adUnitId === "") {
    return { isAvailable: false };
  }
  return { isAvailable: true, admob, adUnitId };
}

function getFirstAdState(source: NativeAdSource): NativeAdState {
  if (source.isAvailable) {
    return LOADING;
  }
  return UNAVAILABLE;
}

/**
 * 네이티브 광고를 불러오고, 화면을 떠나면 해제합니다.
 *
 * @returns 광고 상태(사용 불가, 불러오는 중, 불러옴)
 */
export function useNativeAd(): NativeAdState {
  const [source] = useState<NativeAdSource>(findNativeAdSource);
  const firstAdState: NativeAdState = getFirstAdState(source);
  const [ad, setAd] = useState<NativeAdState>(firstAdState);

  useEffect(() => {
    if (!source.isAvailable) {
      return;
    }
    const { admob, adUnitId }: { admob: AdMobModule; adUnitId: string } = source;
    let isCancelled: boolean = false;
    let destroyAd: () => void = (): void => {};

    const options: RequestOptions = getAdRequestOptions();
    admob.NativeAd.createForAdRequest(adUnitId, options)
      .then((nativeAd: NativeAd) => {
        if (isCancelled) {
          nativeAd.destroy();
          return;
        }
        destroyAd = (): void => nativeAd.destroy();
        setAd({ status: NativeAdStatus.LOADED, nativeAd, admob });
      })
      .catch(() => {
        if (!isCancelled) {
          setAd(UNAVAILABLE);
        }
      });

    return () => {
      isCancelled = true;
      destroyAd();
    };
  }, [source]);

  return ad;
}
