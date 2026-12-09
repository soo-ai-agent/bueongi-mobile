import type { WalkResult } from "../../common/types/navigationTypes";
import { getPassedMinutes } from "./navigationMode";
import { makeDistanceText } from "./routeProgress";

export interface WalkResultTexts {
  duration: string;
  distance: string;
  safetySpots: string;
}

export function getWalkResult(
  startedAtMilliseconds: number,
  endedAtMilliseconds: number,
  walkedMeters: number,
  safetySpotCount: number,
): WalkResult {
  const passedMilliseconds: number = endedAtMilliseconds - startedAtMilliseconds;
  const durationMinutes: number = getPassedMinutes(passedMilliseconds);
  return { durationMinutes, walkedMeters, safetySpotCount };
}

export function getWalkResultTexts(walkResult: WalkResult): WalkResultTexts {
  return {
    duration: `${walkResult.durationMinutes}분`,
    distance: makeDistanceText(walkResult.walkedMeters),
    safetySpots: `${walkResult.safetySpotCount}곳`,
  };
}
