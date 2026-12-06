import { useCallback, useEffect } from "react";
import { initializeAds } from "../../common/lib/ads/admob";
import { warmUpLocation } from "../../common/lib/userLocationManager";
import { StartupStatus } from "../enums/startup";
import { appInfoValuesOf } from "../services/appInfo";
import { judgeStartup, needsLocationPermission } from "../services/startup";
import { getVersionLine } from "../services/versionLine";
import { useGpsRegion, type GpsRegionCheck } from "./useGpsRegion";
import { useLoadAppInfo, type LoadAppInfo } from "./useLoadAppInfo";
import { useSplashDelay } from "./useSplashDelay";
import { useUpdateNotice } from "./useUpdateNotice";

export interface Startup {
  status: StartupStatus;
  versionLine: string;
  checkStartup: () => void;
}

export function useStartup(onReady: (shouldAskLocation: boolean) => void): Startup {
  const { appInfo, loadAppInfo }: LoadAppInfo = useLoadAppInfo();
  const { gpsRegion, recheckGpsRegion }: GpsRegionCheck = useGpsRegion();
  const isSplashDelayDone: boolean = useSplashDelay();
  const isUpdateCleared: boolean = useUpdateNotice(appInfoValuesOf(appInfo).updateRequirement);

  const status: StartupStatus = judgeStartup(appInfo, gpsRegion, isUpdateCleared, isSplashDelayDone);
  const isReady: boolean = status === StartupStatus.READY;
  const shouldAskLocation: boolean = needsLocationPermission(gpsRegion);

  const checkStartup: () => void = useCallback((): void => {
    void loadAppInfo();
    void recheckGpsRegion();
  }, [loadAppInfo, recheckGpsRegion]);

  useEffect(() => {
    warmUpLocation();
    initializeAds();
  }, []);

  useEffect(checkStartup, [checkStartup]);

  useEffect(() => {
    if (isReady) {
      onReady(shouldAskLocation);
    }
  }, [isReady, shouldAskLocation, onReady]);

  return { status, versionLine: getVersionLine(appInfo), checkStartup };
}
