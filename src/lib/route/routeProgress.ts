import { type RouteOption } from "../../types/common/types";
import { RouteType } from "../../enums/route/route";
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
  const hasPath = (route: RouteOption) =>
    Array.isArray(route.path) && route.path.length >= 2;
  return (
    routes.find((route) => route.type === currentType && hasPath(route)) ??
    routes.find(hasPath) ??
    undefined
  );
}
