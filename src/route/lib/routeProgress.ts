import type { LatLng, NavigationStep, RouteOption } from "../../common/types/types";
import type { RouteType } from "../../common/enums/route";
import { metersBetween } from "../../common/utils/geo";

const METERS_PER_KM: number = 1000;
const SECONDS_PER_MINUTE: number = 60;
const DEFAULT_PACE_SECONDS_PER_METER: number = 0.83;

export function formatDistanceKo(distanceMeters: number): string {
  if (distanceMeters < METERS_PER_KM) {
    return `${Math.round(distanceMeters)}m`;
  }
  return `${(distanceMeters / METERS_PER_KM).toFixed(1)}km`;
}

export function parseEtaMinutes(time: string, fallback: number = 0): number {
  const matched: RegExpMatchArray | null = time.match(/\d+/);
  if (matched === null) {
    return fallback;
  }
  return parseInt(matched[0], 10);
}

export function pickRerouteRoute(routes: RouteOption[], currentType: RouteType): RouteOption | undefined {
  const hasPath = (route: RouteOption): boolean => route.path.length >= 2;
  const sameType: RouteOption | undefined = routes.find((route) => route.type === currentType && hasPath(route));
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
    return Math.max(1, Math.round(remainingTimeSeconds / SECONDS_PER_MINUTE));
  }
  return fallbackMinutes;
}

export interface StepGuide {
  text: string;
  distanceText: string;
}

export function guideToNextStep(steps: NavigationStep[], currentStepIndex: number, livePosition: LatLng): StepGuide {
  const nextStep: NavigationStep | undefined = steps[currentStepIndex + 1] ?? steps[currentStepIndex];
  if (!nextStep) {
    return { text: "", distanceText: "" };
  }
  return { text: nextStep.description.trim(), distanceText: formatDistanceKo(metersBetween(livePosition, nextStep)) };
}
