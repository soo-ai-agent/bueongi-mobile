import { AppInfoStatus } from "../enums/appInfo";
import { GpsRegion, StartupStatus } from "../enums/startup";
import type { AppInfoResult } from "../types/appInfo";
import { appInfoValuesOf } from "./appInfo";
import { isOutsideKorea } from "./region";

export function judgeStartup(
  appInfo: AppInfoResult,
  gpsRegion: GpsRegion,
  isUpdateCleared: boolean,
  isSplashDelayDone: boolean
): StartupStatus {
  if (isOutsideKorea(gpsRegion, appInfoValuesOf(appInfo).ipCountryCode)) {
    return StartupStatus.OUTSIDE_KOREA;
  }
  if (appInfo.status === AppInfoStatus.FAILED) {
    return StartupStatus.SERVER_FAILED;
  }
  const isChecking: boolean = appInfo.status === AppInfoStatus.LOADING || gpsRegion === GpsRegion.CHECKING;
  if (isChecking || !isUpdateCleared || !isSplashDelayDone) {
    return StartupStatus.WAITING;
  }
  return StartupStatus.READY;
}

export function needsLocationPermission(gpsRegion: GpsRegion): boolean {
  return gpsRegion === GpsRegion.NO_PERMISSION;
}
