import type { LatLng, NavigationStep, RouteMarker, RouteOption } from "../../common/types/types";
import type { RouteType } from "../../common/enums/route";
import { metersBetween } from "../../common/utils/geo";
import {
  NavigationLabel, awayFromDestinationOf, etaTextOf, farArrivalTitleOf, nearDistanceOf, remainingMetaOf
} from "../enums/navigation";
import { pathLengthMeters } from "../lib/pathGeometry";
import type { RemainingDisplay } from "../types/navigation";

const METERS_PER_KM: number = 1000;
const SECONDS_PER_MINUTE: number = 60;
const MINUTES_PER_HOUR: number = 60;
const DEFAULT_PACE_SECONDS_PER_METER: number = 0.83;
const MIN_MINUTES: number = 1;
const ARRIVAL_METERS: number = 30;
const OFF_ROUTE_METERS: number = 40;

export function formatDistanceKo(distanceMeters: number): string {
  if (distanceMeters < METERS_PER_KM) {
    return `${Math.round(distanceMeters)}m`;
  }
  return `${(distanceMeters / METERS_PER_KM).toFixed(1)}km`;
}

function minutesOfSeconds(seconds: number): number {
  const minutes: number = Math.round(seconds / SECONDS_PER_MINUTE);
  return Math.max(MIN_MINUTES, minutes);
}

export function parseEtaMinutes(time: string, fallback: number): number {
  const hours: RegExpMatchArray | null = time.match(/(\d+)\s*시간/);
  const minutes: RegExpMatchArray | null = time.replace(/\d+\s*시간/, "").match(/\d+/);
  if (hours === null && minutes === null) {
    return fallback;
  }
  return parseInt(hours?.[1] ?? "0", 10) * MINUTES_PER_HOUR + parseInt(minutes?.[0] ?? "0", 10);
}

export function routeEtaMinutes(route: RouteOption): number {
  const walkingMinutes: number = minutesOfSeconds(pathLengthMeters(route.path) * DEFAULT_PACE_SECONDS_PER_METER);
  const total: RouteRemaining = sumSteps(route.steps);
  const etaMinutes: number = parseEtaMinutes(route.time, walkingMinutes);
  return remainingMinutes(total.timeSeconds, etaMinutes);
}

export function pickRerouteRoute(routes: RouteOption[], currentType: RouteType): RouteOption | undefined {
  const hasPath = (route: RouteOption): boolean => route.path.length >= 2;
  const sameType: RouteOption | undefined = routes.find(
    (route: RouteOption) => route.type === currentType && hasPath(route),
  );
  if (sameType) {
    return sameType;
  }
  return routes.find(hasPath);
}

export interface RouteRemaining {
  distanceMeters: number;
  timeSeconds: number;
}

export function sumSteps(steps: NavigationStep[]): RouteRemaining {
  let distanceMeters: number = 0;
  let timeSeconds: number = 0;
  for (const step of steps) {
    distanceMeters += step.distanceMeters;
    timeSeconds += step.timeSeconds;
  }
  return { distanceMeters, timeSeconds };
}

export function computeRouteRemaining(
  pathRemainingMeters: number,
  stepRemaining: RouteRemaining,
  routeTotal: RouteRemaining,
): RouteRemaining {
  let distanceMeters: number = stepRemaining.distanceMeters;
  if (pathRemainingMeters > 0) {
    distanceMeters = pathRemainingMeters;
  }
  let paceSecondsPerMeter: number = DEFAULT_PACE_SECONDS_PER_METER;
  if (routeTotal.distanceMeters > 0 && routeTotal.timeSeconds > 0) {
    paceSecondsPerMeter = routeTotal.timeSeconds / routeTotal.distanceMeters;
  }
  return { distanceMeters, timeSeconds: Math.round(distanceMeters * paceSecondsPerMeter) };
}

export function remainingDistanceText(remainingDistanceMeters: number, fallbackText: string): string {
  if (remainingDistanceMeters > 0) {
    return formatDistanceKo(remainingDistanceMeters);
  }
  return fallbackText;
}

export function remainingMinutes(remainingTimeSeconds: number, fallbackMinutes: number): number {
  if (remainingTimeSeconds > 0) {
    return minutesOfSeconds(remainingTimeSeconds);
  }
  return fallbackMinutes;
}

export function stepPathIndexes(path: LatLng[], steps: NavigationStep[]): number[] {
  if (path.length < 2) {
    return [];
  }
  const indexes: number[] = [];
  let searchFrom: number = 0;
  for (const step of steps) {
    let nearestIndex: number = searchFrom;
    for (let i: number = searchFrom + 1; i < path.length; i += 1) {
      if (metersBetween(step, path[i]) < metersBetween(step, path[nearestIndex])) {
        nearestIndex = i;
      }
    }
    indexes.push(nearestIndex);
    searchFrom = nearestIndex;
  }
  return indexes;
}

export function stepIndexAtProgress(stepIndexesOnPath: number[], pathProgressIndex: number): number {
  let stepIndex: number = 0;
  for (let i: number = 0; i < stepIndexesOnPath.length; i += 1) {
    if (stepIndexesOnPath[i] <= pathProgressIndex) {
      stepIndex = i;
    }
  }
  return stepIndex;
}

export function remainingDisplayOf(
  minutesLeft: number,
  distanceText: string,
  destinationName: string,
): RemainingDisplay {
  return {
    headline: minutesLeft > 0 ? etaTextOf(minutesLeft) : NavigationLabel.ALMOST_THERE,
    metaText: remainingMetaOf(destinationName, distanceText),
    nearText: nearDistanceOf(destinationName, distanceText),
    farArrivalTitle: farArrivalTitleOf(distanceText),
    awayText: awayFromDestinationOf(destinationName, distanceText),
  };
}

export function isNearDestination(livePosition: LatLng, destination: LatLng): boolean {
  return metersBetween(livePosition, destination) <= ARRIVAL_METERS;
}

export function isOffRoute(distanceFromRouteMeters: number, accuracyMeters: number): boolean {
  return distanceFromRouteMeters > Math.max(OFF_ROUTE_METERS, accuracyMeters);
}

export function countPassedSafetySpots(path: LatLng[], markers: RouteMarker[], pathProgressIndex: number): number {
  let passedCount: number = 0;
  for (const marker of markers) {
    let nearestIndex: number = 0;
    for (let i: number = 1; i < path.length; i += 1) {
      if (metersBetween(marker, path[i]) < metersBetween(marker, path[nearestIndex])) {
        nearestIndex = i;
      }
    }
    if (nearestIndex <= pathProgressIndex) {
      passedCount += 1;
    }
  }
  return passedCount;
}
