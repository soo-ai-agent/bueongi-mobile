import { NavigationMode } from "../enums/navigation";

const WEAK_GPS_ACCURACY_METERS: number = 100;
const MS_PER_MINUTE: number = 60_000;
const MIN_MINUTES: number = 1;

interface NavigationModeParams {
  isNearQuestionOpen: boolean;
  isRerouting: boolean;
  accuracyMeters: number;
}

export function isGpsWeak(accuracyMeters: number): boolean {
  return accuracyMeters > WEAK_GPS_ACCURACY_METERS;
}

export function getNavigationMode(
  { isNearQuestionOpen, isRerouting, accuracyMeters }: NavigationModeParams,
): NavigationMode {
  if (isNearQuestionOpen) {
    return NavigationMode.NEAR_DESTINATION;
  }
  if (isRerouting) {
    return NavigationMode.REROUTING;
  }
  if (isGpsWeak(accuracyMeters)) {
    return NavigationMode.WEAK_GPS;
  }
  return NavigationMode.GUIDING;
}

export function getPassedMinutes(passedMs: number): number {
  const minutes: number = Math.round(passedMs / MS_PER_MINUTE);
  return Math.max(MIN_MINUTES, minutes);
}
