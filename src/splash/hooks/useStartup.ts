import { useCallback, useEffect } from "react";
import { initializeAds } from "../../common/lib/ads/admob";
import { warmUpLocation } from "../../common/lib/userLocationManager";
import { GpsRegion, StartupState } from "../enums/startup";
import { judgeStartupState, updateRequirementOf } from "../services/startup";
import { getVersionLine } from "../services/versionLine";
import type { StartupResult } from "../types/startup";
import { useGpsRegion } from "./useGpsRegion";
import { useLoadAppInfo } from "./useLoadAppInfo";
import { useSplashDelay } from "./useSplashDelay";
import { useUpdateNotice } from "./useUpdateNotice";

export function useStartup(onReady: (startup: StartupResult) => void) {
  const { appInfo, loadAppInfo } = useLoadAppInfo();
  const { gpsRegion, recheckGpsRegion } = useGpsRegion();
  const isSplashDelayDone = useSplashDelay();
  const isUpdateCleared = useUpdateNotice(updateRequirementOf(appInfo));
  const startupState = judgeStartupState(appInfo, gpsRegion);

  const retry = useCallback(() => {
    void loadAppInfo();
    void recheckGpsRegion();
  }, [loadAppInfo, recheckGpsRegion]);

  useEffect(() => {
    warmUpLocation();
    initializeAds();
  }, []);

  useEffect(retry, [retry]);

  const isReady = startupState === StartupState.PASSED && isUpdateCleared && isSplashDelayDone;
  const shouldAskLocation = gpsRegion === GpsRegion.NO_PERMISSION;

  useEffect(() => {
    if (isReady) {
      onReady({ isReady: true, shouldAskLocation });
    }
  }, [isReady, shouldAskLocation, onReady]);

  return { startupState, versionLine: getVersionLine(appInfo), retry };
}
