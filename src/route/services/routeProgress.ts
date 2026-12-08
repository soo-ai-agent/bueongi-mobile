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
  const kilometers: number = distanceMeters / METERS_PER_KM;
  return `${kilometers.toFixed(1)}km`;
}

function minutesOfSeconds(seconds: number): number {
  const minutes: number = Math.round(seconds / SECONDS_PER_MINUTE);
  return Math.max(MIN_MINUTES, minutes);
}

function numberOfMatch(match: string[], groupIndex: number): number {
  if (match.length === 0) {
    return 0;
  }
  return parseInt(match[groupIndex], 10);
}

export function parseEtaMinutes(time: string, fallback: number): number {
  const hoursMatch: string[] = time.match(/(\d+)\s*시간/) ?? [];
  const timeWithoutHours: string = time.replace(/\d+\s*시간/, "");
  const minutesMatch: string[] = timeWithoutHours.match(/\d+/) ?? [];
  if (hoursMatch.length === 0 && minutesMatch.length === 0) {
    return fallback;
  }

  const hours: number = numberOfMatch(hoursMatch, 1);
  const minutes: number = numberOfMatch(minutesMatch, 0);
  return hours * MINUTES_PER_HOUR + minutes;
}

export function routeEtaMinutes(route: RouteOption): number {
  const pathMeters: number = pathLengthMeters(route.path);
  const walkingMinutes: number = minutesOfSeconds(pathMeters * DEFAULT_PACE_SECONDS_PER_METER);
  const stepsTotal: RouteRemaining = sumSteps(route.steps);
  const etaMinutes: number = parseEtaMinutes(route.time, walkingMinutes);
  return remainingMinutes(stepsTotal.timeSeconds, etaMinutes);
}

export type RerouteRoute = { hasRoute: true; route: RouteOption } | { hasRoute: false };

export function pickRerouteRoute(routes: RouteOption[], currentType: RouteType): RerouteRoute {
  const hasPath = (route: RouteOption): boolean => route.path.length >= 2;
  const routesWithPath: RouteOption[] = routes.filter(hasPath);
  if (routesWithPath.length === 0) {
    return { hasRoute: false };
  }

  for (const route of routesWithPath) {
    if (route.type === currentType) {
      return { hasRoute: true, route };
    }
  }
  return { hasRoute: true, route: routesWithPath[0] };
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

function remainingMetersOf(pathRemainingMeters: number, stepRemaining: RouteRemaining): number {
  if (pathRemainingMeters > 0) {
    return pathRemainingMeters;
  }
  return stepRemaining.distanceMeters;
}

function paceSecondsPerMeterOf(routeTotal: RouteRemaining): number {
  if (routeTotal.distanceMeters > 0 && routeTotal.timeSeconds > 0) {
    return routeTotal.timeSeconds / routeTotal.distanceMeters;
  }
  return DEFAULT_PACE_SECONDS_PER_METER;
}

export function computeRouteRemaining(
  pathRemainingMeters: number,
  stepRemaining: RouteRemaining,
  routeTotal: RouteRemaining,
): RouteRemaining {
  const distanceMeters: number = remainingMetersOf(pathRemainingMeters, stepRemaining);
  const paceSecondsPerMeter: number = paceSecondsPerMeterOf(routeTotal);
  const timeSeconds: number = Math.round(distanceMeters * paceSecondsPerMeter);
  return { distanceMeters, timeSeconds };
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

function nearestPathIndex(path: LatLng[], point: LatLng, searchFrom: number): number {
  let nearestIndex: number = searchFrom;
  for (let i: number = searchFrom + 1; i < path.length; i += 1) {
    if (metersBetween(point, path[i]) < metersBetween(point, path[nearestIndex])) {
      nearestIndex = i;
    }
  }
  return nearestIndex;
}

export function stepPathIndexes(path: LatLng[], steps: NavigationStep[]): number[] {
  if (path.length < 2) {
    return [];
  }
  const indexes: number[] = [];
  let searchFrom: number = 0;
  for (const step of steps) {
    const nearestIndex: number = nearestPathIndex(path, step, searchFrom);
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

function headlineOf(minutesLeft: number): string {
  if (minutesLeft > 0) {
    return etaTextOf(minutesLeft);
  }
  return NavigationLabel.ALMOST_THERE;
}

export function remainingDisplayOf(
  minutesLeft: number,
  distanceText: string,
  destinationName: string,
): RemainingDisplay {
  return {
    headline: headlineOf(minutesLeft),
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
  const allowedMeters: number = Math.max(OFF_ROUTE_METERS, accuracyMeters);
  return distanceFromRouteMeters > allowedMeters;
}

export function countPassedSafetySpots(path: LatLng[], markers: RouteMarker[], pathProgressIndex: number): number {
  let passedCount: number = 0;
  for (const marker of markers) {
    const nearestIndex: number = nearestPathIndex(path, marker, 0);
    if (nearestIndex <= pathProgressIndex) {
      passedCount += 1;
    }
  }
  return passedCount;
}
