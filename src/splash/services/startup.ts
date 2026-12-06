import { AppInfoStatus, AppUpdateRequirement } from "../enums/appInfo";
import { GpsRegion, StartupState } from "../enums/startup";
import type { AppInfoResult } from "../types/appInfo";
import type { StartupResult } from "../types/startup";
import { isOutsideKorea } from "./region";

export function updateRequirementOf(appInfo: AppInfoResult): AppUpdateRequirement {
  return appInfo.status === AppInfoStatus.SUCCESS ? appInfo.updateRequirement : AppUpdateRequirement.NONE;
}

export function judgeStartupState(appInfo: AppInfoResult, gpsRegion: GpsRegion): StartupState {
  const ipCountryCode: string = appInfo.status === AppInfoStatus.SUCCESS ? appInfo.ipCountryCode : "";

  if (updateRequirementOf(appInfo) === AppUpdateRequirement.FORCE) {
    return StartupState.UPDATE_REQUIRED;
  }
  if (isOutsideKorea(gpsRegion, ipCountryCode)) {
    return StartupState.OUTSIDE_KOREA;
  }
  if (appInfo.status === AppInfoStatus.FAILED) {
    return StartupState.SERVER_FAILED;
  }
  if (appInfo.status === AppInfoStatus.LOADING) {
    return StartupState.CONNECTING_SERVER;
  }
  if (gpsRegion === GpsRegion.CHECKING) {
    return StartupState.CHECKING_LOCATION;
  }
  return StartupState.PASSED;
}

export function startupResultOf(
  startupState: StartupState,
  gpsRegion: GpsRegion,
  isUpdateCleared: boolean,
  isSplashDelayDone: boolean
): StartupResult {
  return {
    isReady: startupState === StartupState.PASSED && isUpdateCleared && isSplashDelayDone,
    shouldAskLocation: gpsRegion === GpsRegion.NO_PERMISSION,
  };
}
