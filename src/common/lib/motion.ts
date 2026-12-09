import type { LastLocation } from "../types/location";
import type { LatLng } from "../types/types";
import { getMetersBetween } from "../utils/geography";

const MAXIMUM_GAP_SECONDS: number = 30;
const ANDROID_UNKNOWN_SPEED: number = 0;
const MOVING_ON_METERS_PER_SECOND: number = 0.7;
const MOVING_OFF_METERS_PER_SECOND: number = 0.3;

interface SpeedInput {
  reportedMetersPerSecond: number;
  previous: LastLocation;
  current: LatLng;
  passedSeconds: number;
}

export function pickSpeed(input: SpeedInput): number {
  if (input.reportedMetersPerSecond > ANDROID_UNKNOWN_SPEED) {
    return input.reportedMetersPerSecond;
  }
  if (!input.previous.isKnown) {
    return 0;
  }

  const hasTimePassed: boolean = input.passedSeconds > 0;
  const isGapTooLong: boolean = input.passedSeconds > MAXIMUM_GAP_SECONDS;
  if (!hasTimePassed || isGapTooLong) {
    return 0;
  }

  const movedMeters: number = getMetersBetween(input.previous.position, input.current);
  return movedMeters / input.passedSeconds;
}

export function pickIsMoving(wasMoving: boolean, speedMetersPerSecond: number): boolean {
  if (wasMoving) {
    return speedMetersPerSecond > MOVING_OFF_METERS_PER_SECOND;
  }
  return speedMetersPerSecond > MOVING_ON_METERS_PER_SECOND;
}
