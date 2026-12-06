import { AppInfoStatus, AppUpdateRequirement } from "../enums/appInfo";
import { GpsRegion } from "../enums/startup";
import type { AppInfoResult } from "../types/appInfo";
import type { StartupResult } from "../types/startup";
import { isOutsideKorea } from "./region";

export function updateRequirementOf(appInfo: AppInfoResult): AppUpdateRequirement {
  return appInfo.status === AppInfoStatus.SUCCESS ? appInfo.updateRequirement : AppUpdateRequirement.NONE;
}

export function isBlockedOutsideKorea(appInfo: AppInfoResult, gpsRegion: GpsRegion): boolean {
  const ipCountryCode: string = appInfo.status === AppInfoStatus.SUCCESS ? appInfo.ipCountryCode : "";
  return isOutsideKorea(gpsRegion, ipCountryCode);
}

export function isServerFailed(appInfo: AppInfoResult, gpsRegion: GpsRegion): boolean {
  return appInfo.status === AppInfoStatus.FAILED && !isBlockedOutsideKorea(appInfo, gpsRegion);
}

function hasStartupIssue(appInfo: AppInfoResult, gpsRegion: GpsRegion): boolean {
  return isBlockedOutsideKorea(appInfo, gpsRegion) || isServerFailed(appInfo, gpsRegion);
}

export function startupResultOf(
  appInfo: AppInfoResult,
  gpsRegion: GpsRegion,
  isUpdateCleared: boolean,
  isSplashDelayDone: boolean
): StartupResult {
  const isChecking: boolean = appInfo.status === AppInfoStatus.LOADING || gpsRegion === GpsRegion.CHECKING;
  const isWaiting: boolean = isChecking || !isUpdateCleared || !isSplashDelayDone;
  return {
    isReady: !isWaiting && !hasStartupIssue(appInfo, gpsRegion),
    shouldAskLocation: gpsRegion === GpsRegion.NO_PERMISSION,
  };
}
