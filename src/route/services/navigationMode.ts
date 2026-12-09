import { NavigationMode } from "../enums/navigation";

const WEAK_GPS_RANGE_METERS: number = 100;
const MS_PER_MINUTE: number = 60_000;
const MIN_MINUTES: number = 1;

interface NavigationModeParams {
  isNearQuestionOpen: boolean;
  isRerouting: boolean;
  gpsRangeMeters: number;
}

export function isGpsWeak(gpsRangeMeters: number): boolean {
  return gpsRangeMeters > WEAK_GPS_RANGE_METERS;
}

export function getNavigationMode(
  { isNearQuestionOpen, isRerouting, gpsRangeMeters }: NavigationModeParams,
): NavigationMode {
  if (isNearQuestionOpen) {
    return NavigationMode.NEAR_DESTINATION;
  }
  if (isRerouting) {
    return NavigationMode.REROUTING;
  }
  if (isGpsWeak(gpsRangeMeters)) {
    return NavigationMode.WEAK_GPS;
  }
  return NavigationMode.GUIDING;
}

export function getPassedMinutes(passedMs: number): number {
  const minutes: number = Math.round(passedMs / MS_PER_MINUTE);
  return Math.max(MIN_MINUTES, minutes);
}
