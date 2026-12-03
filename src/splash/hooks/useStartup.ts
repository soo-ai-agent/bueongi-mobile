import { useEffect } from "react";
import { useOnboardingStatus } from "../../onboarding/hooks/useOnboardingStatus";
import { AppInfoStatus } from "../enums/appInfo";
import type { StartupResult } from "../types/startup";
import { useLoadAppInfo } from "./useLoadAppInfo";
import { useSplashDelay } from "./useSplashDelay";

/** 서버 확인 성공 + 온보딩 여부 읽기 + 최소 노출(3초, 제품 결정)이 모두 끝나면 onReady 를 부릅니다. */
export function useStartup(onReady: (startup: StartupResult) => void) {
  const { appInfo, loadAppInfo } = useLoadAppInfo();
  const isOnboarded: boolean | null = useOnboardingStatus();
  const isSplashDelayDone: boolean = useSplashDelay();

  useEffect(() => {
    void loadAppInfo();
  }, [loadAppInfo]);

  useEffect(() => {
    if (appInfo.status === AppInfoStatus.SUCCESS && isOnboarded !== null && isSplashDelayDone) {
      onReady({ updateRequirement: appInfo.updateRequirement, isOnboarded });
    }
  }, [appInfo, isOnboarded, isSplashDelayDone, onReady]);

  return { appInfo, retry: loadAppInfo };
}
