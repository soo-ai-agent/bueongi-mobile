import { AppInfoStatus, AppUpdateRequirement } from "../enums/appInfo";
import { GpsRegion } from "../enums/startup";
import type { AppInfoResult } from "../types/appInfo";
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

export function isStartupReady(
  appInfo: AppInfoResult,
  gpsRegion: GpsRegion,
  isUpdateCleared: boolean,
  isSplashDelayDone: boolean
): boolean {
  const isChecking: boolean = appInfo.status === AppInfoStatus.LOADING || gpsRegion === GpsRegion.CHECKING;
  const isWaiting: boolean = isChecking || !isUpdateCleared || !isSplashDelayDone;
  return !isWaiting && !hasStartupIssue(appInfo, gpsRegion);
}

export function needsLocationPermission(gpsRegion: GpsRegion): boolean {
  return gpsRegion === GpsRegion.NO_PERMISSION;
}
