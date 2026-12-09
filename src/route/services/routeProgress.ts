import type { LatLng, NavigationStep, RouteMarker, RouteOption } from "../../common/types/types";
import type { RouteType } from "../../common/enums/route";
import { getMetersBetween } from "../../common/utils/geography";
import {
  NavigationLabel, getAwayFromDestination, getArrivalText, getFarArrivalTitle, getNearDistance, getRemainingInformation
} from "../enums/navigation";
import { getPathLengthMeters } from "../lib/pathGeometry";
import type { RemainingDisplay } from "../types/navigation";

const METERS_PER_KILOMETER: number = 1000;
const SECONDS_PER_MINUTE: number = 60;
const MINUTES_PER_HOUR: number = 60;
const DEFAULT_PACE_SECONDS_PER_METER: number = 0.83;
const MINIMUM_MINUTES: number = 1;
const ARRIVAL_METERS: number = 30;
const OFF_ROUTE_METERS: number = 40;

export function makeDistanceText(distanceMeters: number): string {
  if (distanceMeters < METERS_PER_KILOMETER) {
    return `${Math.round(distanceMeters)}m`;
  }
  const kilometers: number = distanceMeters / METERS_PER_KILOMETER;
  return `${kilometers.toFixed(1)}km`;
}

function getMinutesFromSeconds(seconds: number): number {
  const minutes: number = Math.round(seconds / SECONDS_PER_MINUTE);
  return Math.max(MINIMUM_MINUTES, minutes);
}

function getMatchNumber(match: string[], groupIndex: number): number {
  if (match.length === 0) {
    return 0;
  }
  return parseInt(match[groupIndex], 10);
}

export function readRouteMinutes(time: string, defaultMinutes: number): number {
  const hoursMatch: string[] = time.match(/(\d+)\s*시간/) ?? [];
  const timeWithoutHours: string = time.replace(/\d+\s*시간/, "");
  const minutesMatch: string[] = timeWithoutHours.match(/\d+/) ?? [];
  if (hoursMatch.length === 0 && minutesMatch.length === 0) {
    return defaultMinutes;
  }

  const hours: number = getMatchNumber(hoursMatch, 1);
  const minutes: number = getMatchNumber(minutesMatch, 0);
  return hours * MINUTES_PER_HOUR + minutes;
}

export function getRouteMinutes(route: RouteOption): number {
  const pathMeters: number = getPathLengthMeters(route.path);
  const walkingMinutes: number = getMinutesFromSeconds(pathMeters * DEFAULT_PACE_SECONDS_PER_METER);
  const stepsTotal: RouteRemaining = sumSteps(route.steps);
  const routeMinutes: number = readRouteMinutes(route.time, walkingMinutes);
  return getRemainingMinutes(stepsTotal.timeSeconds, routeMinutes);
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

export function getRemainingDistanceText(remainingDistanceMeters: number, defaultText: string): string {
  if (remainingDistanceMeters > 0) {
    return makeDistanceText(remainingDistanceMeters);
  }
  return defaultText;
}

export function getRemainingMinutes(remainingTimeSeconds: number, defaultMinutes: number): number {
  if (remainingTimeSeconds > 0) {
    return getMinutesFromSeconds(remainingTimeSeconds);
  }
  return defaultMinutes;
}

function findClosestPathIndex(path: LatLng[], point: LatLng, searchFrom: number): number {
  let closestIndex: number = searchFrom;
  for (let index: number = searchFrom + 1; index < path.length; index += 1) {
    if (getMetersBetween(point, path[index]) < getMetersBetween(point, path[closestIndex])) {
      closestIndex = index;
    }
  }
  return closestIndex;
}

export function getStepPathIndexes(path: LatLng[], steps: NavigationStep[]): number[] {
  if (path.length < 2) {
    return [];
  }
  const indexes: number[] = [];
  let searchFrom: number = 0;
  for (const step of steps) {
    const closestIndex: number = findClosestPathIndex(path, step, searchFrom);
    indexes.push(closestIndex);
    searchFrom = closestIndex;
  }
  return indexes;
}

export function findStepIndex(stepIndexesOnPath: number[], pathProgressIndex: number): number {
  let stepIndex: number = 0;
  for (let index: number = 0; index < stepIndexesOnPath.length; index += 1) {
    if (stepIndexesOnPath[index] <= pathProgressIndex) {
      stepIndex = index;
    }
  }
  return stepIndex;
}

function getHeadline(minutesLeft: number): string {
  if (minutesLeft > 0) {
    return getArrivalText(minutesLeft);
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
    informationText: getRemainingInformation(destinationName, distanceText),
    nearText: getNearDistance(destinationName, distanceText),
    farArrivalTitle: getFarArrivalTitle(distanceText),
    awayText: getAwayFromDestination(destinationName, distanceText),
  };
}

export function isNearDestination(livePosition: LatLng, destination: LatLng): boolean {
  return getMetersBetween(livePosition, destination) <= ARRIVAL_METERS;
}

export function isOffRoute(distanceFromRouteMeters: number, gpsRangeMeters: number): boolean {
  const allowedMeters: number = Math.max(OFF_ROUTE_METERS, gpsRangeMeters);
  return distanceFromRouteMeters > allowedMeters;
}

export function countPassedSafetySpots(path: LatLng[], markers: RouteMarker[], pathProgressIndex: number): number {
  let passedCount: number = 0;
  for (const marker of markers) {
    const closestIndex: number = findClosestPathIndex(path, marker, 0);
    if (closestIndex <= pathProgressIndex) {
      passedCount += 1;
    }
  }
  return passedCount;
}
