import { useCallback, useEffect } from "react";
import { initializeAds } from "../../common/lib/ads/admob";
import { warmUpLocation } from "../../common/lib/userLocationManager";
import { AppInfoStatus, AppUpdateRequirement } from "../enums/appInfo";
import { GpsRegion, StartupMessages } from "../enums/startup";
import { isAbroad } from "../services/region";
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

  const isAppInfoLoaded = appInfo.status === AppInfoStatus.SUCCESS;
  const ipCountryCode = isAppInfoLoaded ? appInfo.ipCountryCode : "";
  const updateRequirement = isAppInfoLoaded ? appInfo.updateRequirement : AppUpdateRequirement.NONE;

  const isUserAbroad = isAbroad(gpsRegion, ipCountryCode);
  const isUpdateRequired = updateRequirement === AppUpdateRequirement.FORCE;
  const isUpdateCleared = useUpdateNotice(updateRequirement);
  const isRegionAllowed = gpsRegion !== GpsRegion.CHECKING && !isUserAbroad;

  const retry = useCallback(() => {
    void loadAppInfo();
    void recheckGpsRegion();
  }, [loadAppInfo, recheckGpsRegion]);

  useEffect(() => {
    warmUpLocation();
    initializeAds();
  }, []);

  useEffect(retry, [retry]);

  const isReady = isAppInfoLoaded && isUpdateCleared && isRegionAllowed && isSplashDelayDone;
  const shouldAskLocation = gpsRegion === GpsRegion.NO_PERMISSION;

  useEffect(() => {
    if (isReady) {
      onReady({ shouldAskLocation });
    }
  }, [isReady, shouldAskLocation, onReady]);

  const isServerUnreachable = appInfo.status === AppInfoStatus.FAILED;

  let waitingMessage = StartupMessages.STARTING_SOON;
  if (gpsRegion === GpsRegion.CHECKING) {
    waitingMessage = StartupMessages.CHECKING_LOCATION;
  }
  if (appInfo.status === AppInfoStatus.LOADING) {
    waitingMessage = StartupMessages.CONNECTING_SERVER;
  }
  const versionLine = getVersionLine(appInfo);

  return { isUpdateRequired, isUserAbroad, isServerUnreachable, waitingMessage, versionLine, retry };
}
