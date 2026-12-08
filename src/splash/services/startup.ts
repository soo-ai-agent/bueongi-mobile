import { AppInfoStatus } from "../enums/appInfo";
import { GpsRegion } from "../enums/startup";
import type { AppInfoResult, AppInfoValues } from "../types/appInfo";
import type { StartupJudgment } from "../types/startup";
import { appInfoValuesOf } from "./appInfo";
import { isOutsideKorea } from "./region";

export function judgeStartup(
  appInfo: AppInfoResult,
  gpsRegion: GpsRegion,
  isUpdateCleared: boolean,
  isSplashDelayDone: boolean
): StartupJudgment {
  const appInfoValues: AppInfoValues = appInfoValuesOf(appInfo);
  const isOutside: boolean = isOutsideKorea(gpsRegion, appInfoValues.ipCountryCode);
  const isServerFailed: boolean = appInfo.status === AppInfoStatus.FAILED && !isOutside;
  const isChecking: boolean = appInfo.status === AppInfoStatus.LOADING || gpsRegion === GpsRegion.CHECKING;
  const isWaiting: boolean = isChecking || !isUpdateCleared || !isSplashDelayDone;
  const isReady: boolean = !isWaiting && !isOutside && !isServerFailed;

  return { isOutsideKorea: isOutside, isServerFailed, isReady };
}

export function needsLocationPermission(gpsRegion: GpsRegion): boolean {
  return gpsRegion === GpsRegion.NO_PERMISSION;
}
