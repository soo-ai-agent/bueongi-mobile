export const ROUTE_COMPARISON_MAP_LEVEL: number = 4;

export enum RouteSheetStatus {
  ORIGIN_NEEDED = "ORIGIN_NEEDED",
  LOADING = "LOADING",
  FAILED = "FAILED",
  ROUTES = "ROUTES",
}

export enum RouteComparisonLabel {
  SEARCH_DESTINATION = "목적지 검색하기",
  CHANGE = "변경",
  ORIGIN_TITLE = "현재 위치 확인이 필요해요",
  ORIGIN_DESCRIPTION = "위치를 허용하면 선택한 목적지까지의 안심 경로를 요청할 수 있어요.",
  REQUEST_ORIGIN = "현재 위치 확인",
  PICK_ORIGIN = "위치가 안 잡히면, 출발지 직접 선택하기",
  LOADING = "실시간 경로를 불러오는 중입니다.",
  RETRY = "다시 시도",
  OPEN_DETAIL = "경로 보기",
  MISSING_ICON = "📍",
  MISSING_TITLE = "목적지가 없어요",
  MISSING_DESCRIPTION = "먼저 목적지를 검색해 주세요.",
}

export function endpointsOf(originName: string, destinationName: string): string {
  return `${originName} → ${destinationName}`;
}

export function openDetailLabelOf(routeName: string): string {
  return `${routeName} 경로 보기`;
}
