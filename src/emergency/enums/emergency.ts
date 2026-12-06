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

export enum GuardianListStatus {
  LOADING = "LOADING",
  LOADED = "LOADED",
  UNREADABLE = "UNREADABLE",
}

export enum PrimaryGuardianStatus {
  LOADING = "LOADING",
  NONE = "NONE",
  REGISTERED = "REGISTERED",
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

export const GUARDIAN_NAME_MAX_LENGTH: number = 20;

export enum GuardianLabel {
  TITLE = "내 정보",
  SECTION_TITLE = "보호자",
  NOTICE_ICON = "ⓘ",
  EMPTY = "등록된 보호자가 없어요.",
  AVATAR = "👤",
  PHONE_ICON = "☎",
  REMOVE_ICON = "✕",
  ADD_ICON = "＋",
  ADD = "보호자 추가",
  ADD_FORM_SUBMIT = "등록",
  CANCEL = "취소",
  RETRY = "다시 시도",
  LEGAL_LINK = "권한·오픈소스 라이선스 안내 ›",
  NAME_PLACEHOLDER = "이름 (예: 엄마)",
  PHONE_PLACEHOLDER = "전화번호 (예: 010-1234-5678)",
}

export function guardianNoticeOf(maxGuardians: number): string {
  return "위급 상황에서 길안내 화면의 '긴급 도움'을 누르면 112 전화, 보호자에게 바로 전화, 위치 링크가 담긴 긴급 메시지 공유를"
    + ` 한 번에 할 수 있어요. 여기에 보호자를 등록해 두세요. (최대 ${maxGuardians}명)`;
}

export function guardianLimitMessage(maxGuardians: number): string {
  return `보호자는 최대 ${maxGuardians}명까지 등록할 수 있어요.`;
}

export function removeGuardianLabelOf(guardianName: string): string {
  return `${guardianName} 삭제`;
}
