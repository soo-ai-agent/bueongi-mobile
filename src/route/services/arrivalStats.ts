import type { ArrivalStats } from "../../common/types/navigationTypes";
import { minutesOfElapsed } from "./navigationMode";
import { formatDistanceKo } from "./routeProgress";

export interface ArrivalStatTexts {
  duration: string;
  distance: string;
  safetySpots: string;
}

export function arrivalStatsOf(
  startedAtMs: number,
  endedAtMs: number,
  walkedMeters: number,
  safetySpotCount: number,
): ArrivalStats {
  return { durationMinutes: minutesOfElapsed(endedAtMs - startedAtMs), walkedMeters, safetySpotCount };
}

export function arrivalStatTextsOf(stats: ArrivalStats): ArrivalStatTexts {
  return {
    duration: `${stats.durationMinutes}분`,
    distance: formatDistanceKo(stats.walkedMeters),
    safetySpots: `${stats.safetySpotCount}곳`,
  };
}
