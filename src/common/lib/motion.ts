import type { LatLng } from "../types/types";
import { metersBetween } from "../utils/geo";

const MAX_GAP_SECONDS: number = 30;
const ANDROID_UNKNOWN_SPEED: number = 0;
const MOVING_ON_METERS_PER_SECOND: number = 0.7;
const MOVING_OFF_METERS_PER_SECOND: number = 0.3;

interface SpeedInput {
  reportedMetersPerSecond: number;
  previous: LatLng | undefined;
  current: LatLng;
  elapsedSeconds: number;
}

export function pickSpeedMetersPerSecond(input: SpeedInput): number {
  if (input.reportedMetersPerSecond > ANDROID_UNKNOWN_SPEED) {
    return input.reportedMetersPerSecond;
  }
  if (!input.previous || input.elapsedSeconds <= 0 || input.elapsedSeconds > MAX_GAP_SECONDS) {
    return 0;
  }
  return metersBetween(input.previous, input.current) / input.elapsedSeconds;
}

export function pickIsMoving(wasMoving: boolean, speedMetersPerSecond: number): boolean {
  if (wasMoving) {
    return speedMetersPerSecond > MOVING_OFF_METERS_PER_SECOND;
  }
  return speedMetersPerSecond > MOVING_ON_METERS_PER_SECOND;
}
