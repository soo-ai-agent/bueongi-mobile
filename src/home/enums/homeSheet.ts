export enum HomeSheetLabel {
  TITLE = "오늘 밤도 같이 갈게요",
  SUBTITLE = "안전한 길로 집까지 안내해요.",
  GO_SUBTITLE = "안심 경로로 바로 출발해요",
  REGISTER_SUBTITLE = "한 번 등록하면 바로 출발해요",
  RECENT_TITLE = "최근 목적지",
}

export enum HomeShortcutKind {
  NONE = "NONE",
  GO = "GO",
  REGISTER = "REGISTER",
}

export const HOME_RECENT_LIMIT: number = 3;

export function registerTitleOf(label: string): string {
  return `${label} 주소를 등록해 주세요`;
}
