import { useCallback, useEffect } from "react";
import { useOnboardingStatus } from "../../onboarding/hooks/useOnboardingStatus";
import { AppInfoStatus } from "../enums/appInfo";
import { RegionStatus } from "../enums/startup";
import { isOutsideKorea } from "../services/region";
import type { StartupResult } from "../types/startup";
import { useLoadAppInfo } from "./useLoadAppInfo";
import { useRegionCheck } from "./useRegionCheck";
import { useSplashDelay } from "./useSplashDelay";

/** 서버 확인 성공 + 한국 밖이 아님 + 온보딩 여부 읽기 + 최소 노출(3초, 제품 결정)이 모두 끝나면 onReady 를 부릅니다. */
export function useStartup(onReady: (startup: StartupResult) => void) {
  const { appInfo, loadAppInfo } = useLoadAppInfo();
  const isOnboarded: boolean | null = useOnboardingStatus();
  const isSplashDelayDone: boolean = useSplashDelay();
  const { region, recheckRegion } = useRegionCheck();

  const retry = useCallback((): void => {
    void loadAppInfo();
    void recheckRegion();
  }, [loadAppInfo, recheckRegion]);

  useEffect(retry, [retry]);

  const serverCountryCode: string = appInfo.status === AppInfoStatus.SUCCESS ? appInfo.countryCode : "";
  const isBlocked: boolean = isOutsideKorea(region, serverCountryCode);

  useEffect(() => {
    if (appInfo.status !== AppInfoStatus.SUCCESS) return; // 서버 확인 전이거나 실패
    if (region === RegionStatus.CHECKING) return; // 위치 확인 중
    if (isBlocked) return; // 한국 밖
    if (isOnboarded === null) return; // 온보딩 여부 읽는 중
    if (!isSplashDelayDone) return; // 최소 노출 시간 전

    onReady({ updateRequirement: appInfo.updateRequirement, isOnboarded });
  }, [appInfo, region, isBlocked, isOnboarded, isSplashDelayDone, onReady]);

  return { appInfo, isOutsideKorea: isBlocked, retry };
}
