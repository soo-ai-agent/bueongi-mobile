export enum PlaceResultMessages {
  SAVE_FAILED = "저장 공간 문제로 집 주소를 저장하지 못했어요. 다시 시도해 주세요.",
}

export enum HomeAddressStatus {
  LOADING = "LOADING",
  NONE = "NONE",
  REGISTERED = "REGISTERED",
}

export enum RecentDateLabel {
  TODAY = "오늘",
  YESTERDAY = "어제",
}

export function getVisitedDate(month: number, day: number): string {
  return `${month}월 ${day}일`;
}
