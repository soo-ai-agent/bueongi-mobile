import { useCallback, useEffect } from "react";
import { useOnboardingStatus } from "../../onboarding/hooks/useOnboardingStatus";
import { AppInfoStatus } from "../enums/appInfo";
import { RegionStatus } from "../enums/startup";
import type { StartupResult } from "../types/startup";
import { useLoadAppInfo } from "./useLoadAppInfo";
import { useRegionCheck } from "./useRegionCheck";
import { useSplashDelay } from "./useSplashDelay";

/**
 * 서버 확인 성공 + 한국 밖이 아님 + 온보딩 여부 읽기 + 최소 노출(3초, 제품 결정)이 모두 끝나면 onReady 를 부릅니다.
 * 위치를 모르면(권한 거부, 측정 실패) 막지 않습니다.
 */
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

  useEffect(() => {
    const isRegionAllowed: boolean = region === RegionStatus.KOREA || region === RegionStatus.UNKNOWN;
    if (appInfo.status === AppInfoStatus.SUCCESS && isRegionAllowed && isOnboarded !== null && isSplashDelayDone) {
      onReady({ updateRequirement: appInfo.updateRequirement, isOnboarded });
    }
  }, [appInfo, region, isOnboarded, isSplashDelayDone, onReady]);

  return { appInfo, region, retry };
}
