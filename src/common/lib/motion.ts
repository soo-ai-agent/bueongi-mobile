import type { LatLng } from "../types/types";
import { metersBetween } from "../utils/geo";

const MAX_GAP_SECONDS: number = 30;

interface SpeedInput {
  /** Android 는 속도를 모르면 0 을 주므로 0 은 모름으로 다룬다. */
  reportedMetersPerSecond: number;
  previous: LatLng | undefined;
  current: LatLng;
  elapsedSeconds: number;
}

export function pickSpeedMetersPerSecond(input: SpeedInput): number {
  if (input.reportedMetersPerSecond > 0) {
    return input.reportedMetersPerSecond;
  }
  if (!input.previous || input.elapsedSeconds <= 0 || input.elapsedSeconds > MAX_GAP_SECONDS) {
    return 0;
  }
  return metersBetween(input.previous, input.current) / input.elapsedSeconds;
}
