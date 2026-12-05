import { useCallback, useEffect } from "react";
import { initializeAds } from "../../common/lib/ads/admob";
import { warmUpLocation } from "../../common/lib/userLocationManager";
import { GpsRegion, StartupState } from "../enums/startup";
import { judgeStartupState, updateRequirementOf } from "../services/startup";
import { getVersionLine } from "../services/versionLine";
import type { StartupResult } from "../types/startup";
import { useGpsRegion, type GpsRegionCheck } from "./useGpsRegion";
import { useLoadAppInfo, type LoadAppInfo } from "./useLoadAppInfo";
import { useSplashDelay } from "./useSplashDelay";
import { useUpdateNotice } from "./useUpdateNotice";

export interface Startup {
  startupState: StartupState;
  versionLine: string;
  retry: () => void;
}

export function useStartup(onReady: (startup: StartupResult) => void): Startup {
  const { appInfo, loadAppInfo }: LoadAppInfo = useLoadAppInfo();
  const { gpsRegion, recheckGpsRegion }: GpsRegionCheck = useGpsRegion();
  const isSplashDelayDone: boolean = useSplashDelay();
  const isUpdateCleared: boolean = useUpdateNotice(updateRequirementOf(appInfo));
  const startupState: StartupState = judgeStartupState(appInfo, gpsRegion);

  const retry: () => void = useCallback((): void => {
    void loadAppInfo();
    void recheckGpsRegion();
  }, [loadAppInfo, recheckGpsRegion]);

  useEffect(() => {
    warmUpLocation();
    initializeAds();
  }, []);

  useEffect(retry, [retry]);

  const isReady: boolean = startupState === StartupState.PASSED && isUpdateCleared && isSplashDelayDone;
  const shouldAskLocation: boolean = gpsRegion === GpsRegion.NO_PERMISSION;

  useEffect(() => {
    if (isReady) {
      onReady({ isReady: true, shouldAskLocation });
    }
  }, [isReady, shouldAskLocation, onReady]);

  return { startupState, versionLine: getVersionLine(appInfo), retry };
}
