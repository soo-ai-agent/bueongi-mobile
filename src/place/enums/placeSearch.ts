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
  CLEAR_KEYWORD = "검색어 지우기",
  SAVE_NOTICE = " 주소로 등록할 장소를 검색해 선택하세요.",
  RECENT_TITLE = "최근 목적지",
  RECENT_EMPTY = "최근 검색한 목적지가 없어요.",
  ORIGIN_PLACEHOLDER = "출발지로 지정할 장소 검색",
  DESTINATION_PLACEHOLDER = "어디로 갈까요?",
  UNAVAILABLE_TITLE = "지금은 장소 검색을 쓸 수 없어요",
  UNAVAILABLE_DESCRIPTION = "서버가 장소 검색을 제공하지 못하는 상태예요. 잠시 후에도 계속되면 관리자에게 문의해 주세요.",
  FAILED_TITLE = "검색 결과를 불러올 수 없어요",
  FAILED_DESCRIPTION = "잠시 후 다시 시도하거나, 다른 검색어로 검색해 보세요.",
  RETRY = "다시 시도",
  SEARCHING = "장소를 검색하는 중이에요…",
  NOT_FOUND_DESCRIPTION = "역 이름이나 건물 이름으로 다시 검색해 보세요.",
  KEYWORD_HINT = "역 이름, 건물 이름, 주소로 찾을 수 있어요.",
}

export function savePlaceholderOf(label: string): string {
  return `${label}(으)로 등록할 장소 검색`;
}

export function notFoundTitleOf(keyword: string): string {
  return `'${keyword}'에 맞는 곳을 찾지 못했어요`;
}

export function resultCountOf(count: number): string {
  return `검색 결과 ${count}곳`;
}
