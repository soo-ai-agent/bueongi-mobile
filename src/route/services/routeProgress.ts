import type { LatLng, NavigationStep, RouteMarker, RouteOption } from "../../common/types/types";
import type { RouteType } from "../../common/enums/route";
import { getMetersBetween } from "../../common/utils/geo";
import {
  NavigationLabel, getAwayFromDestination, getEtaText, getFarArrivalTitle, getNearDistance, getRemainingMeta
} from "../enums/navigation";
import { getPathLengthMeters } from "../lib/pathGeometry";
import type { RemainingDisplay } from "../types/navigation";

const METERS_PER_KM: number = 1000;
const SECONDS_PER_MINUTE: number = 60;
const MINUTES_PER_HOUR: number = 60;
const DEFAULT_PACE_SECONDS_PER_METER: number = 0.83;
const MIN_MINUTES: number = 1;
const ARRIVAL_METERS: number = 30;
const OFF_ROUTE_METERS: number = 40;

export function makeDistanceText(distanceMeters: number): string {
  if (distanceMeters < METERS_PER_KM) {
    return `${Math.round(distanceMeters)}m`;
  }
  const kilometers: number = distanceMeters / METERS_PER_KM;
  return `${kilometers.toFixed(1)}km`;
}

function getMinutesFromSeconds(seconds: number): number {
  const minutes: number = Math.round(seconds / SECONDS_PER_MINUTE);
  return Math.max(MIN_MINUTES, minutes);
}

function getMatchNumber(match: string[], groupIndex: number): number {
  if (match.length === 0) {
    return 0;
  }
  return parseInt(match[groupIndex], 10);
}

export function readEtaMinutes(time: string, fallback: number): number {
  const hoursMatch: string[] = time.match(/(\d+)\s*시간/) ?? [];
  const timeWithoutHours: string = time.replace(/\d+\s*시간/, "");
  const minutesMatch: string[] = timeWithoutHours.match(/\d+/) ?? [];
  if (hoursMatch.length === 0 && minutesMatch.length === 0) {
    return fallback;
  }

  const hours: number = getMatchNumber(hoursMatch, 1);
  const minutes: number = getMatchNumber(minutesMatch, 0);
  return hours * MINUTES_PER_HOUR + minutes;
}

export function getRouteEtaMinutes(route: RouteOption): number {
  const pathMeters: number = getPathLengthMeters(route.path);
  const walkingMinutes: number = getMinutesFromSeconds(pathMeters * DEFAULT_PACE_SECONDS_PER_METER);
  const stepsTotal: RouteRemaining = sumSteps(route.steps);
  const etaMinutes: number = readEtaMinutes(route.time, walkingMinutes);
  return getRemainingMinutes(stepsTotal.timeSeconds, etaMinutes);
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

function getRemainingMeters(pathRemainingMeters: number, stepRemaining: RouteRemaining): number {
  if (pathRemainingMeters > 0) {
    return pathRemainingMeters;
  }
  return stepRemaining.distanceMeters;
}

function getPaceSecondsPerMeter(routeTotal: RouteRemaining): number {
  if (routeTotal.distanceMeters > 0 && routeTotal.timeSeconds > 0) {
    return routeTotal.timeSeconds / routeTotal.distanceMeters;
  }
  return DEFAULT_PACE_SECONDS_PER_METER;
}

export function getRouteRemaining(
  pathRemainingMeters: number,
  stepRemaining: RouteRemaining,
  routeTotal: RouteRemaining,
): RouteRemaining {
  const distanceMeters: number = getRemainingMeters(pathRemainingMeters, stepRemaining);
  const paceSecondsPerMeter: number = getPaceSecondsPerMeter(routeTotal);
  const timeSeconds: number = Math.round(distanceMeters * paceSecondsPerMeter);
  return { distanceMeters, timeSeconds };
}

export function getRemainingDistanceText(remainingDistanceMeters: number, fallbackText: string): string {
  if (remainingDistanceMeters > 0) {
    return makeDistanceText(remainingDistanceMeters);
  }
  return fallbackText;
}

export function getRemainingMinutes(remainingTimeSeconds: number, fallbackMinutes: number): number {
  if (remainingTimeSeconds > 0) {
    return getMinutesFromSeconds(remainingTimeSeconds);
  }
  return fallbackMinutes;
}

function findNearestPathIndex(path: LatLng[], point: LatLng, searchFrom: number): number {
  let nearestIndex: number = searchFrom;
  for (let i: number = searchFrom + 1; i < path.length; i += 1) {
    if (getMetersBetween(point, path[i]) < getMetersBetween(point, path[nearestIndex])) {
      nearestIndex = i;
    }
  }
  return nearestIndex;
}

export function getStepPathIndexes(path: LatLng[], steps: NavigationStep[]): number[] {
  if (path.length < 2) {
    return [];
  }
  const indexes: number[] = [];
  let searchFrom: number = 0;
  for (const step of steps) {
    const nearestIndex: number = findNearestPathIndex(path, step, searchFrom);
    indexes.push(nearestIndex);
    searchFrom = nearestIndex;
  }
  return indexes;
}

export function findStepIndex(stepIndexesOnPath: number[], pathProgressIndex: number): number {
  let stepIndex: number = 0;
  for (let i: number = 0; i < stepIndexesOnPath.length; i += 1) {
    if (stepIndexesOnPath[i] <= pathProgressIndex) {
      stepIndex = i;
    }
  }
  return stepIndex;
}

function getHeadline(minutesLeft: number): string {
  if (minutesLeft > 0) {
    return getEtaText(minutesLeft);
  }
  return NavigationLabel.ALMOST_THERE;
}

export function getRemainingDisplay(
  minutesLeft: number,
  distanceText: string,
  destinationName: string,
): RemainingDisplay {
  return {
    headline: getHeadline(minutesLeft),
    metaText: getRemainingMeta(destinationName, distanceText),
    nearText: getNearDistance(destinationName, distanceText),
    farArrivalTitle: getFarArrivalTitle(distanceText),
    awayText: getAwayFromDestination(destinationName, distanceText),
  };
}

export function isNearDestination(livePosition: LatLng, destination: LatLng): boolean {
  return getMetersBetween(livePosition, destination) <= ARRIVAL_METERS;
}

export function isOffRoute(distanceFromRouteMeters: number, accuracyMeters: number): boolean {
  const allowedMeters: number = Math.max(OFF_ROUTE_METERS, accuracyMeters);
  return distanceFromRouteMeters > allowedMeters;
}

export function countPassedSafetySpots(path: LatLng[], markers: RouteMarker[], pathProgressIndex: number): number {
  let passedCount: number = 0;
  for (const marker of markers) {
    const nearestIndex: number = findNearestPathIndex(path, marker, 0);
    if (nearestIndex <= pathProgressIndex) {
      passedCount += 1;
    }
  }
  return passedCount;
}
