import { useCallback, useEffect } from "react";
import { useOnboardingStatus } from "../../onboarding/hooks/useOnboardingStatus";
import { AppInfoStatus } from "../enums/appInfo";
import { GpsRegion } from "../enums/startup";
import { isAbroad } from "../services/region";
import type { StartupResult } from "../types/startup";
import { useGpsRegion } from "./useGpsRegion";
import { useLoadAppInfo } from "./useLoadAppInfo";
import { useLocationGranted } from "./useLocationGranted";
import { useSplashDelay } from "./useSplashDelay";

export function useStartup(onReady: (startup: StartupResult) => void) {
  const { appInfo, loadAppInfo } = useLoadAppInfo();
  const { gpsRegion, recheckGpsRegion } = useGpsRegion();
  const isOnboarded: boolean | null = useOnboardingStatus();
  const isLocationGranted: boolean | null = useLocationGranted();
  const isSplashDelayDone: boolean = useSplashDelay();

  const ipCountryCode: string = appInfo.status === AppInfoStatus.SUCCESS ? appInfo.ipCountryCode : "";
  const isUserAbroad: boolean = isAbroad(gpsRegion, ipCountryCode);

  const retry = useCallback((): void => {
    void loadAppInfo();
    void recheckGpsRegion();
  }, [loadAppInfo, recheckGpsRegion]);

  useEffect(retry, [retry]);

  useEffect(() => {
    if (appInfo.status !== AppInfoStatus.SUCCESS) return;
    if (gpsRegion === GpsRegion.CHECKING) return;
    if (isUserAbroad) return;
    if (isOnboarded === null) return;
    if (isLocationGranted === null) return;
    if (!isSplashDelayDone) return;

    onReady({
      updateRequirement: appInfo.updateRequirement,
      isOnboarded,
      shouldAskLocation: !isLocationGranted,
    });
  }, [appInfo, gpsRegion, isUserAbroad, isOnboarded, isLocationGranted, isSplashDelayDone, onReady]);

  return { appInfo, isUserAbroad, retry };
}
