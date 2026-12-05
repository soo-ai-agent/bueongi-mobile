import { useCallback, useEffect } from "react";
import { initializeAds } from "../../common/lib/ads/admob";
import { warmUpLocation } from "../../common/lib/userLocationManager";
import { OnboardingStatus } from "../../onboarding/enums/onboardingStatus";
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
  const onboardingStatus = useOnboardingStatus();
  const isSplashDelayDone = useSplashDelay();

  const isAppInfoLoaded = appInfo.status === AppInfoStatus.SUCCESS;
  const ipCountryCode = isAppInfoLoaded ? appInfo.ipCountryCode : "";
  const updateRequirement = isAppInfoLoaded ? appInfo.updateRequirement : AppUpdateRequirement.NONE;

  const isUserAbroad = isAbroad(gpsRegion, ipCountryCode);
  const isUpdateRequired = updateRequirement === AppUpdateRequirement.FORCE;
  const isUpdateNoticeAnswered = useUpdateNotice(updateRequirement);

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
    if (appInfo.status !== AppInfoStatus.SUCCESS) return;
    if (isUpdateRequired) return;
    if (!isUpdateNoticeAnswered) return;
    if (gpsRegion === GpsRegion.CHECKING) return;
    if (isUserAbroad) return;
    if (onboardingStatus === OnboardingStatus.CHECKING) return;
    if (!isSplashDelayDone) return;

    onReady({
      isOnboarded: onboardingStatus === OnboardingStatus.SEEN,
      shouldAskLocation: gpsRegion === GpsRegion.NO_PERMISSION,
    });
  }, [
    appInfo.status, isUpdateRequired, isUpdateNoticeAnswered, gpsRegion, isUserAbroad, onboardingStatus,
    isSplashDelayDone, onReady,
  ]);

  return { appInfo, isUserAbroad, isUpdateRequired, retry };
}
