import { AppInfoStatus, AppUpdateRequirement } from "../enums/appInfo";
import { GpsRegion } from "../enums/startup";
import type { AppInfoResult } from "../types/appInfo";
import type { StartupJudgment } from "../types/startup";
import { isOutsideKorea } from "./region";

export function updateRequirementOf(appInfo: AppInfoResult): AppUpdateRequirement {
  return appInfo.status === AppInfoStatus.SUCCESS ? appInfo.updateRequirement : AppUpdateRequirement.NONE;
}

export function judgeStartup(
  appInfo: AppInfoResult,
  gpsRegion: GpsRegion,
  isUpdateCleared: boolean,
  isSplashDelayDone: boolean
): StartupJudgment {
  const ipCountryCode: string = appInfo.status === AppInfoStatus.SUCCESS ? appInfo.ipCountryCode : "";
  const isOutside: boolean = isOutsideKorea(gpsRegion, ipCountryCode);
  const isServerFailed: boolean = appInfo.status === AppInfoStatus.FAILED && !isOutside;
  const isChecking: boolean = appInfo.status === AppInfoStatus.LOADING || gpsRegion === GpsRegion.CHECKING;
  const isWaiting: boolean = isChecking || !isUpdateCleared || !isSplashDelayDone;

  return { isOutsideKorea: isOutside, isServerFailed, isReady: !isWaiting && !isOutside && !isServerFailed };
}

export function needsLocationPermission(gpsRegion: GpsRegion): boolean {
  return gpsRegion === GpsRegion.NO_PERMISSION;
}
