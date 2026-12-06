export enum PlaceResultMessages {
  SAVE_FAILED = "저장 공간 문제로 장소를 저장하지 못했어요. 다시 시도해 주세요.",
  LIST_UNREADABLE = "저장한 장소를 읽지 못했어요. 잠시 후 다시 시도해 주세요.",
  CLEAR_NOT_SAVED = "해제했지만 저장 공간 문제로 저장되지 않았어요. 앱을 다시 켜면 되돌아올 수 있어요.",
  LABEL_REQUIRED = "장소 이름을 입력해 주세요.",
  CHANGE_NOT_SAVED = "변경했지만 저장 공간 문제로 저장되지 않았어요. 앱을 다시 켜면 되돌아올 수 있어요.",
}

export function savedPlaceLimitMessage(maxSavedPlaces: number): string {
  return `저장한 장소는 최대 ${maxSavedPlaces}개까지 등록할 수 있어요.`;
}

export enum SavePlaceResult {
  SAVED = "SAVED",
  CHANGED_NOT_SAVED = "CHANGED_NOT_SAVED",
  LIMIT_REACHED = "LIMIT_REACHED",
  LIST_UNREADABLE = "LIST_UNREADABLE",
}

export enum SavedPlacesLoadStatus {
  LOADED = "LOADED",
  UNREADABLE = "UNREADABLE",
}

export enum SavedPlaceListStatus {
  LOADING = "LOADING",
  LOADED = "LOADED",
  UNREADABLE = "UNREADABLE",
}

export enum StoredSavedPlacesStatus {
  STORED = "STORED",
  MISSING = "MISSING",
  UNREADABLE = "UNREADABLE",
}

export enum LegacySavedPlaceId {
  SCHOOL = "school",
  WORK = "work",
}
