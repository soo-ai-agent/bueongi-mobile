import type { RouteOption, RouteType } from './types';

/**
 * 길안내 표시·경로 선택 헬퍼(순수) — 웹 `utils/tripEta.ts`·`features/route/routeSelection.ts`·
 * `routeProgress.ts`의 RN 이식. 화면(NavigationScreen)이 파생값 계산·재탐색 후보 선택에 쓴다.
 */

/** 거리 표기 통일 — 1km 미만은 m 반올림, 이상은 km 소수 1자리(길안내 화면 공통). */
export function formatDistanceKo(distanceM: number): string {
  if (distanceM < 1000) {
    return `${Math.round(distanceM)}m`;
  }
  return `${(distanceM / 1000).toFixed(1)}km`;
}

/** "24분" 같은 표시 문자열에서 분(minutes) 정수를 추출한다. 실패 시 fallback(카운트다운 초기값용). */
export function parseEtaMinutes(time: string, fallback = 0): number {
  const matched: RegExpMatchArray | null = time.match(/\d+/);
  return matched ? parseInt(matched[0], 10) : fallback;
}

/** 경로 유형 정규화 — 허용 집합(safe/main/fast)이 아니면 fallback. */
export function normalizeRouteType(value: unknown, fallback: RouteType = 'safe'): RouteType {
  return value === 'safe' || value === 'main' || value === 'fast' ? value : fallback;
}

/**
 * 재탐색 결과에서 안내를 이어갈 경로를 고른다:
 * 같은 유형 + 실경로(path) 우선 → 실경로가 있는 첫 후보 → 없으면 null(재탐색 실패 처리).
 * 실경로 없는 후보로 바꾸면 이탈 판정·남은 경로선이 무의미해지므로 채택하지 않는다.
 */
export function pickRerouteRoute(routes: RouteOption[], currentType: RouteType): RouteOption | null {
  const hasPath = (route: RouteOption) => Array.isArray(route.path) && route.path.length >= 2;
  return routes.find((route) => route.type === currentType && hasPath(route)) ?? routes.find(hasPath) ?? null;
}
