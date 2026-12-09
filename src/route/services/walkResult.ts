import type { WalkResult } from "../../common/types/navigationTypes";
import { getPassedMinutes } from "./navigationMode";
import { makeDistanceText } from "./routeProgress";

export interface WalkResultTexts {
  duration: string;
  distance: string;
  safetySpots: string;
}

export function getWalkResult(
  startedAtMs: number,
  endedAtMs: number,
  walkedMeters: number,
  safetySpotCount: number,
): WalkResult {
  const passedMs: number = endedAtMs - startedAtMs;
  const durationMinutes: number = getPassedMinutes(passedMs);
  return { durationMinutes, walkedMeters, safetySpotCount };
}

export function getWalkResultTexts(walkResult: WalkResult): WalkResultTexts {
  return {
    duration: `${walkResult.durationMinutes}분`,
    distance: makeDistanceText(walkResult.walkedMeters),
    safetySpots: `${walkResult.safetySpotCount}곳`,
  };
}
