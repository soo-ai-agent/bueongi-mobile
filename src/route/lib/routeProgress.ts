import { type RouteOption, type NavigationStep } from "../../common/types/types";
import { RouteType } from "../../common/enums/route";

export function formatDistanceKo(distanceMeters: number): string {
  if (distanceMeters < 1000) {
    return `${Math.round(distanceMeters)}m`;
  }
  return `${(distanceMeters / 1000).toFixed(1)}km`;
}

export function parseEtaMinutes(time: string, fallback = 0): number {
  const matched: RegExpMatchArray | null = time.match(/\d+/);
  if (matched === null) {
    return fallback;
  }
  return parseInt(matched[0], 10);
}

export function pickRerouteRoute(
  routes: RouteOption[],
  currentType: RouteType,
): RouteOption | undefined {
  const hasPath = (route: RouteOption) => route.path.length >= 2;
  const sameType: RouteOption | undefined =
    routes.find((route) => route.type === currentType && hasPath(route));
  if (sameType) {
    return sameType;
  }
  return routes.find(hasPath);
}

const DEFAULT_PACE_SECONDS_PER_METER: number = 0.83;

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
