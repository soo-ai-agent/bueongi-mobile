import type { ArrivalStats } from "../../common/types/navigationTypes";
import { getElapsedMinutes } from "./navigationMode";
import { makeDistanceText } from "./routeProgress";

export interface ArrivalStatTexts {
  duration: string;
  distance: string;
  safetySpots: string;
}

export function getArrivalStats(
  startedAtMs: number,
  endedAtMs: number,
  walkedMeters: number,
  safetySpotCount: number,
): ArrivalStats {
  const elapsedMs: number = endedAtMs - startedAtMs;
  const durationMinutes: number = getElapsedMinutes(elapsedMs);
  return { durationMinutes, walkedMeters, safetySpotCount };
}

export function getArrivalStatTexts(stats: ArrivalStats): ArrivalStatTexts {
  return {
    duration: `${stats.durationMinutes}분`,
    distance: makeDistanceText(stats.walkedMeters),
    safetySpots: `${stats.safetySpotCount}곳`,
  };
}
