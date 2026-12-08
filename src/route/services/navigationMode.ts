import { NavigationMode } from "../enums/navigation";

const WEAK_GPS_ACCURACY_METERS: number = 100;
const MS_PER_MINUTE: number = 60_000;
const MIN_MINUTES: number = 1;

interface NavigationModeParams {
  isNearPromptOpen: boolean;
  isRerouting: boolean;
  accuracyMeters: number;
}

export function isGpsWeak(accuracyMeters: number): boolean {
  return accuracyMeters > WEAK_GPS_ACCURACY_METERS;
}

export function getNavigationMode(
  { isNearPromptOpen, isRerouting, accuracyMeters }: NavigationModeParams,
): NavigationMode {
  if (isNearPromptOpen) {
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

export function getElapsedMinutes(elapsedMs: number): number {
  const minutes: number = Math.round(elapsedMs / MS_PER_MINUTE);
  return Math.max(MIN_MINUTES, minutes);
}
