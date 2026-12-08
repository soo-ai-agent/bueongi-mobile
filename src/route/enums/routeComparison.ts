import { RouteType } from "../../common/enums/route";

export const ROUTE_COMPARISON_MAP_LEVEL: number = 4;

export enum RouteSheetStatus {
  ORIGIN_NEEDED = "ORIGIN_NEEDED",
  LOADING = "LOADING",
  FAILED = "FAILED",
  ROUTES = "ROUTES",
}

export enum RouteComparisonLabel {
  SEARCH_DESTINATION = "목적지 검색하기",
  SHEET_TITLE = "어느 길로 갈까요?",
  ROUTE_GROUP = "경로",
  RECOMMENDED = "추천",
  ORIGIN_TITLE = "현재 위치 확인이 필요해요",
  ORIGIN_DESCRIPTION = "위치를 허용하면 선택한 목적지까지의 안심 경로를 요청할 수 있어요.",
  REQUEST_ORIGIN = "현재 위치 확인",
  LOCATING = "현재 위치를 확인하는 중이에요",
  PICK_ORIGIN = "위치가 안 잡히면, 출발지 직접 선택하기",
  LOADING_TITLE = "안전한 길을 찾고 있어요",
  LOADING_DESCRIPTION = "길마다 CCTV·비상벨·가로등을 세어 보는 중이에요.",
  LOADING_CTA = "경로를 찾는 중이에요",
  FAILED_TITLE = "걸어서 갈 수 있는 경로를 찾지 못했어요",
  SEARCH_AGAIN = "목적지 다시 검색",
  SEARCH_BY_MAIN_ROAD = "큰길 기준으로 다시 찾기",
  MISSING_TITLE = "목적지가 없어요",
  MISSING_DESCRIPTION = "먼저 목적지를 검색해 주세요.",
}

export enum RouteNameLabel {
  SAFE = "안심",
  MAIN = "큰길",
  FAST = "빠른 길",
}

export enum RouteStartLabel {
  SAFE = "안심 경로로 출발",
  MAIN = "큰길 경로로 출발",
  FAST = "빠른 길로 출발",
}

export enum RouteTimeUnit {
  MINUTE = "분",
}

export function getRouteName(routeType: RouteType): RouteNameLabel {
  switch (routeType) {
    case RouteType.SAFE:
      return RouteNameLabel.SAFE;
    case RouteType.MAIN:
      return RouteNameLabel.MAIN;
    case RouteType.FAST:
      return RouteNameLabel.FAST;
    default: {
      const unhandled: never = routeType;
      return unhandled;
    }
  }
}

export function getStartLabel(routeType: RouteType): RouteStartLabel {
  switch (routeType) {
    case RouteType.SAFE:
      return RouteStartLabel.SAFE;
    case RouteType.MAIN:
      return RouteStartLabel.MAIN;
    case RouteType.FAST:
      return RouteStartLabel.FAST;
    default: {
      const unhandled: never = routeType;
      return unhandled;
    }
  }
}

export function getOriginFrom(originName: string): string {
  return `${originName}에서`;
}

export function getRouteCardLabel(routeName: string, time: string, dist: string, spotTexts: string[]): string {
  return [routeName, time, dist, ...spotTexts].join(", ");
}
