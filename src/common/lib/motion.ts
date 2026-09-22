import type { LatLng } from "../types/types";
import { haversineMeters } from "../utils/geo";

const MAX_GAP_S: number = 30;

export interface SpeedInput {
  /** Android 는 속도를 모르면 0 을 주므로 0 은 모름으로 다룬다. */
  reportedMps: number | undefined;
  previous: LatLng | undefined;
  current: LatLng;
  elapsedS: number;
}

export function resolveSpeedMps(input: SpeedInput): number {
  if (input.reportedMps !== undefined && input.reportedMps > 0) {
    return input.reportedMps;
  }
  if (!input.previous || input.elapsedS <= 0 || input.elapsedS > MAX_GAP_S) {
    return 0;
  }
  return haversineMeters(input.previous, input.current) / input.elapsedS;
}
