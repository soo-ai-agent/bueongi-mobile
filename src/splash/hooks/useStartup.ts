import { useCallback, useEffect } from "react";
import { initializeAds } from "../../common/lib/ads/admob";
import { warmUpLocation } from "../../common/lib/userLocationManager";
import { useOnboardingStatus } from "../../onboarding/hooks/useOnboardingStatus";
import { AppInfoStatus, AppUpdateRequirement } from "../enums/appInfo";
import { GpsRegion } from "../enums/startup";
import { isAbroad } from "../services/region";
import type { StartupResult } from "../types/startup";
import { useGpsRegion } from "./useGpsRegion";
import { useLoadAppInfo } from "./useLoadAppInfo";
import { useSplashDelay } from "./useSplashDelay";
import { useUpdateNotice } from "./useUpdateNotice";

export function useStartup(onReady: (startup: StartupResult) => void) {
  const { appInfo, loadAppInfo } = useLoadAppInfo();
  const { gpsRegion, recheckGpsRegion } = useGpsRegion();
  const isOnboarded = useOnboardingStatus();
  const isSplashDelayDone = useSplashDelay();

  const loadedAppInfo = appInfo.status === AppInfoStatus.SUCCESS ? appInfo : undefined;
  const isUserAbroad = isAbroad(gpsRegion, loadedAppInfo?.ipCountryCode ?? "");
  const isUpdateRequired = loadedAppInfo?.updateRequirement === AppUpdateRequirement.FORCE;
  const isUpdateNoticeAnswered = useUpdateNotice(loadedAppInfo?.updateRequirement);

  const retry = useCallback(() => {
    void loadAppInfo();
    void recheckGpsRegion();
  }, [loadAppInfo, recheckGpsRegion]);

  useEffect(() => {
    warmUpLocation();
    initializeAds();
  }, []);

  useEffect(retry, [retry]);

  useEffect(() => {
    if (loadedAppInfo === undefined) return;
    if (isUpdateRequired) return;
    if (!isUpdateNoticeAnswered) return;
    if (gpsRegion === GpsRegion.CHECKING) return;
    if (isUserAbroad) return;
    if (isOnboarded === null) return;
    if (!isSplashDelayDone) return;

    onReady({ isOnboarded, shouldAskLocation: gpsRegion === GpsRegion.NO_PERMISSION });
  }, [
    loadedAppInfo, isUpdateRequired, isUpdateNoticeAnswered, gpsRegion, isUserAbroad, isOnboarded,
    isSplashDelayDone, onReady,
  ]);

  return { appInfo, isUserAbroad, isUpdateRequired, retry };
}
