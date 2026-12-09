import { AppInformationStatus } from "../enums/appInformation";
import { GpsRegion } from "../enums/startup";
import type { AppInformationResult, AppInformationValues } from "../types/appInformation";
import type { StartupResult } from "../types/startup";
import { getAppInformationValues } from "./appInformation";
import { isOutsideKorea } from "./region";

export function getStartupResult(
  appInformation: AppInformationResult,
  gpsRegion: GpsRegion,
  isUpdateCleared: boolean,
  isSplashDelayDone: boolean
): StartupResult {
  const appInformationValues: AppInformationValues = getAppInformationValues(appInformation);
  const isOutside: boolean = isOutsideKorea(gpsRegion, appInformationValues.ipCountryCode);
  const isServerFailed: boolean = appInformation.status === AppInformationStatus.FAILED && !isOutside;
  const isAppInformationLoading: boolean = appInformation.status === AppInformationStatus.LOADING;
  const isChecking: boolean = isAppInformationLoading || gpsRegion === GpsRegion.CHECKING;
  const isWaiting: boolean = isChecking || !isUpdateCleared || !isSplashDelayDone;
  const isReady: boolean = !isWaiting && !isOutside && !isServerFailed;

  return { isOutsideKorea: isOutside, isServerFailed, isReady };
}

export function needsLocationPermission(gpsRegion: GpsRegion): boolean {
  return gpsRegion === GpsRegion.NO_PERMISSION;
}
