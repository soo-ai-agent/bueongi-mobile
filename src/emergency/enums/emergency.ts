export enum ContactResultMessages {
  GUARDIAN_ADD_NOT_PERSISTED = "보호자를 등록했지만 저장 공간 문제로 저장되지 않았어요. 앱을 다시 켜면 사라질 수 있어요.",
  ADD_NOT_PERSISTED = "저장 공간이 부족해 연락처를 저장하지 못했어요. 앱을 다시 켜면 사라질 수 있어요.",
  REMOVE_NOT_PERSISTED = "저장 공간 문제로 삭제가 저장되지 않았어요. 앱을 다시 켜면 다시 보일 수 있어요.",
}

export function contactLimitMessage(maxContacts: number): string {
  return `긴급 연락처는 최대 ${maxContacts}명까지 등록할 수 있어요.`;
}

export function guardianLimitMessage(maxContacts: number): string {
  return `보호자는 최대 ${maxContacts}명까지 등록할 수 있어요.`;
}

export enum EmergencyResultMessages {
  CALL_FAILED = "전화 앱을 열지 못했어요. 직접 전화를 걸어 주세요.",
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
