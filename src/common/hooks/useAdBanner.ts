import { useState } from "react";
import { AdBannerStatus } from "../enums/ads";
import { getAdMob, type AdMobLoad, type AdMobModule } from "../lib/ads/admob";
import { pickAdUnitId } from "../lib/ads/adUnit";
import { ADMOB_BANNER_ID } from "../lib/config";

interface AdBannerHidden {
  status: AdBannerStatus.HIDDEN;
}

interface AdBannerPlaceholder {
  status: AdBannerStatus.PLACEHOLDER;
}

interface AdBannerAd {
  status: AdBannerStatus.AD;
  admob: AdMobModule;
  adUnitId: string;
  isLoaded: boolean;
  markLoaded: () => void;
  markLoadFailed: (error: Error) => void;
}

export type AdBannerState = AdBannerHidden | AdBannerPlaceholder | AdBannerAd;

/**
 * 배너 광고를 숨길지, 자리만 보일지, 광고를 보일지 정합니다.
 *
 * @returns 배너 상태와, 광고일 때의 로드 결과 기록 함수
 */
export function useAdBanner(): AdBannerState {
  const loaded: AdMobLoad = getAdMob();
  const [isLoaded, setIsLoaded] = useState<boolean>(false);

  if (!loaded.isAvailable) {
    if (__DEV__) {
      return { status: AdBannerStatus.PLACEHOLDER };
    }
    return { status: AdBannerStatus.HIDDEN };
  }
  const admob: AdMobModule = loaded.admob;
  const adUnitId: string = pickAdUnitId(ADMOB_BANNER_ID, admob.TestIds.BANNER);
  if (adUnitId === "") {
    return { status: AdBannerStatus.HIDDEN };
  }

  const markLoaded = (): void => {
    setIsLoaded(true);
  };
  const markLoadFailed = (error: Error): void => {
    setIsLoaded(false);
    if (__DEV__) {
      console.warn("[배너 광고] 로드 실패", error);
    }
  };

  return { status: AdBannerStatus.AD, admob, adUnitId, isLoaded, markLoaded, markLoadFailed };
}
