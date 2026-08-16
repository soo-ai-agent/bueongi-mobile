export enum SavePlaceResult {
  SAVED = "SAVED",
  /** 화면에는 적용됐지만 저장은 실패 — 앱 재시작 시 사라질 수 있음을 정직 고지해야 한다. */
  SAVED_NOT_PERSISTED = "SAVED_NOT_PERSISTED",
}

export enum AddContactResult {
  ADDED = "ADDED",
  ADDED_NOT_PERSISTED = "ADDED_NOT_PERSISTED",
  LIMIT_EXCEEDED = "LIMIT_EXCEEDED",
}

export enum RemoveContactResult {
  REMOVED = "REMOVED",
  REMOVED_NOT_PERSISTED = "REMOVED_NOT_PERSISTED",
}

/** 도메인 분기가 없는 단순 저장 결과(최근 목적지 등). */
export enum PersistResult {
  PERSISTED = "PERSISTED",
  NOT_PERSISTED = "NOT_PERSISTED",
}
