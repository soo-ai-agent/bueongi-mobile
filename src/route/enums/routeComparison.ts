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
  SHEET_TITLE = "어느 길로 갈까요?",
  RECOMMENDED = "추천",
  ORIGIN_TITLE = "현재 위치 확인이 필요해요",
  ORIGIN_DESCRIPTION = "위치를 허용하면 선택한 목적지까지의 안심 경로를 요청할 수 있어요.",
  REQUEST_ORIGIN = "현재 위치 확인",
  LOCATING = "현재 위치를 확인하는 중이에요",
  PICK_ORIGIN = "위치가 안 잡히면, 출발지 직접 선택하기",
  LOADING_TITLE = "안전한 길을 찾고 있어요",
  LOADING_DESCRIPTION = "길마다 CCTV·비상벨·가로등을 세어 보는 중이에요.",
  LOADING_CTA = "경로를 찾는 중이에요",
  FAILED_TITLE = "경로를 찾지 못했어요",
  SEARCH_AGAIN = "목적지 다시 검색",
  RETRY = "다시 시도",
  MISSING_TITLE = "목적지가 없어요",
  MISSING_DESCRIPTION = "먼저 목적지를 검색해 주세요.",
}

export function spotCountOf(label: string, count: number): string {
  return `${label} ${count}`;
}

export function openDetailLabelOf(routeName: string): string {
  return `${routeName} 보기`;
}

export function originFromOf(originName: string): string {
  return `${originName}에서`;
}

export function routeCardLabelOf(routeName: string, meta: string, spotTexts: string[]): string {
  return [routeName, meta, ...spotTexts].join(", ");
}
