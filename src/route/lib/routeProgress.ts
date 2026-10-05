import { type RouteOption } from "../../common/types/types";
import { RouteType } from "../../common/enums/route";
export function formatDistanceKo(distanceM: number): string {
  if (distanceM < 1000) {
    return `${Math.round(distanceM)}m`;
  }
  return `${(distanceM / 1000).toFixed(1)}km`;
}
export function parseEtaMinutes(time: string, fallback = 0): number {
  const matched = time.match(/\d+/);
  return matched ? parseInt(matched[0], 10) : fallback;
}
export function pickRerouteRoute(
  routes: RouteOption[],
  currentType: RouteType,
): RouteOption | undefined {
  const hasPath = (route: RouteOption) => Array.isArray(route.path) && route.path.length >= 2;
  const sameType = routes.find((route) => route.type === currentType && hasPath(route));
  if (sameType) {
    return sameType;
  }
  return routes.find(hasPath);
}

const DEFAULT_PACE_S_PER_M: number = 0.83;

export interface RouteRemaining {
  distanceM: number;
  timeS: number;
}

export function computeRouteRemaining(
  pathRemainingM: number,
  stepRemaining: RouteRemaining,
  routeTotal: RouteRemaining,
): RouteRemaining {
  const distanceM: number = pathRemainingM > 0 ? pathRemainingM : stepRemaining.distanceM;
  const paceSecPerM: number =
    routeTotal.distanceM > 0 && routeTotal.timeS > 0
      ? routeTotal.timeS / routeTotal.distanceM
      : DEFAULT_PACE_S_PER_M;
  return { distanceM, timeS: Math.round(distanceM * paceSecPerM) };
}
