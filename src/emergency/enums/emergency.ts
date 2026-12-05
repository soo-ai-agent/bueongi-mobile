export enum GuardianResultMessages {
  REGISTER_NOT_SAVED = "보호자를 등록했지만 저장 공간 문제로 저장되지 않았어요. 앱을 다시 켜면 사라질 수 있어요.",
  REMOVE_NOT_SAVED = "저장 공간 문제로 삭제가 저장되지 않았어요. 앱을 다시 켜면 다시 보일 수 있어요.",
  LIST_UNREADABLE = "저장된 보호자 목록을 읽지 못했어요. 잠시 후 다시 시도해 주세요.",
}

export enum GuardianValidationMessages {
  NAME_AND_PHONE_REQUIRED = "이름과 전화번호를 모두 입력해 주세요.",
  PHONE_INVALID = "올바른 전화번호를 입력해 주세요. (예: 010-1234-5678)",
}

export enum EmergencyResultMessages {
  CALL_FAILED = "전화 앱을 열지 못했어요. 직접 전화를 걸어 주세요.",
}

export enum GuardianLoadStatus {
  LOADED = "LOADED",
  UNREADABLE = "UNREADABLE",
}

export enum AddGuardianResult {
  ADDED = "ADDED",
  ADDED_NOT_SAVED = "ADDED_NOT_SAVED",
  LIMIT_EXCEEDED = "LIMIT_EXCEEDED",
  LIST_UNREADABLE = "LIST_UNREADABLE",
}

export enum RemoveGuardianResult {
  REMOVED = "REMOVED",
  REMOVED_NOT_SAVED = "REMOVED_NOT_SAVED",
  LIST_UNREADABLE = "LIST_UNREADABLE",
}
