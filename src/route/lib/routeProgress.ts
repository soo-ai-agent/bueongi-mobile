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
  return (
    routes.find((route) => route.type === currentType && hasPath(route)) ??
    routes.find(hasPath) ??
    undefined
  );
}

/** 걷는 속도를 알 수 없을 때 쓰는 기본 보행 페이스(초/m) — 약 4.3km/h. */
const DEFAULT_PACE_S_PER_M: number = 0.83;

export interface RouteRemaining {
  distanceM: number;
  timeS: number;
}

/**
 * 남은 거리·시간 — 경로선 위 현재 위치 기준의 남은 거리를 우선 쓰고(연속적으로 줄어든다),
 * 시간은 경로 전체의 평균 보행 페이스로 환산한다.
 * 단계 합계만 쓰면 다음 안내 지점을 지날 때만 값이 뚝 떨어져, 긴 직진 구간에서 예상 시간이 멈춘 것처럼 보인다.
 */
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
