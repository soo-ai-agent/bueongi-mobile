export enum PlaceSearchStatus {
  KEYWORD_TOO_SHORT = "KEYWORD_TOO_SHORT",
  SEARCHING = "SEARCHING",
  FOUND = "FOUND",
  NOT_FOUND = "NOT_FOUND",
  FAILED = "FAILED",
  UNAVAILABLE = "UNAVAILABLE",
}

export enum PlaceSearchLabel {
  BACK = "뒤로 가기",
  BACK_ICON = "‹",
  CLEAR_KEYWORD = "검색어 지우기",
  CLEAR_ICON = "✕",
  SEARCH_ICON = "🔍",
  SAVE_NOTICE = " 주소로 등록할 장소를 검색해 선택하세요.",
  RECENT_TITLE = "🕘 최근 검색",
  RECENT_EMPTY = "최근 검색한 목적지가 없어요.",
  ORIGIN_PLACEHOLDER = "출발지로 지정할 장소 검색",
  DESTINATION_PLACEHOLDER = "장소, 버스, 지하철역 검색",
  STATE_ICON = "📍",
  UNAVAILABLE_TITLE = "지금은 장소 검색을 쓸 수 없어요",
  UNAVAILABLE_DESCRIPTION = "서버가 장소 검색을 제공하지 못하는 상태예요. 잠시 후에도 계속되면 관리자에게 문의해 주세요.",
  FAILED_TITLE = "검색 결과를 불러올 수 없어요",
  FAILED_DESCRIPTION = "잠시 후 다시 시도하거나, 다른 검색어로 검색해 보세요.",
  RETRY = "↻ 다시 시도",
  SEARCHING = "장소를 검색하는 중이에요…",
  NOT_FOUND_DESCRIPTION = "다른 장소명이나 주소로 검색해 보세요.",
}

export function savePlaceholderOf(label: string): string {
  return `${label}(으)로 등록할 장소 검색`;
}

export function notFoundTitleOf(keyword: string): string {
  return `'${keyword}' 검색 결과가 없어요`;
}
