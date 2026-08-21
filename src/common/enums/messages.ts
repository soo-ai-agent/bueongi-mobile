export enum PlaceResultMessages {
  SAVE_FAILED = "저장 공간이 부족해 장소를 저장하지 못했어요. 앱을 다시 켜면 사라질 수 있어요.",
  CLEAR_NOT_PERSISTED = "해제했지만 저장 공간 문제로 저장되지 않았어요. 앱을 다시 켜면 되돌아올 수 있어요.",
  SLOT_LABEL_REQUIRED = "장소 이름을 입력해 주세요.",
  SLOT_CHANGE_NOT_PERSISTED = "변경했지만 저장 공간 문제로 저장되지 않았어요. 앱을 다시 켜면 되돌아올 수 있어요.",
}

export function savedPlaceLimitMessage(maxSlots: number): string {
  return `자주 가는 장소는 최대 ${maxSlots}개까지 등록할 수 있어요.`;
}

export enum ContactResultMessages {
  GUARDIAN_ADD_NOT_PERSISTED = "보호자를 등록했지만 저장 공간 문제로 저장되지 않았어요. 앱을 다시 켜면 사라질 수 있어요.",
  ADD_NOT_PERSISTED = "저장 공간이 부족해 연락처를 저장하지 못했어요. 앱을 다시 켜면 사라질 수 있어요.",
  REMOVE_NOT_PERSISTED = "저장 공간 문제로 삭제가 저장되지 않았어요. 앱을 다시 켜면 다시 보일 수 있어요.",
}

export enum ShareResultMessages {
  LINK_PREPARING = "공유 링크를 준비하고 있어요. 잠시 후 다시 눌러 주세요.",
  SHEET_FAILED = "공유 화면을 열지 못했어요. 다시 시도해 주세요.",
  NOTIFY_FAILED = "알림 전송에 실패했어요. 다시 시도해 주세요.",
}

export enum EmergencyResultMessages {
  CALL_FAILED = "전화 앱을 열지 못했어요. 직접 전화를 걸어 주세요.",
}

export enum LocationResultMessages {
  PERMISSION_CHECK_FAILED = "위치 권한을 확인하지 못했어요. 잠시 후 다시 시도해 주세요.",
  PERMISSION_REQUIRED = "길안내 중 실시간 위치가 필요해요. 설정에서 위치 권한을 허용해 주세요.",
  TRACKING_FAILED = "현재 위치를 추적하지 못했어요. 실내·지하는 신호가 약할 수 있어요.",
}

export function contactLimitMessage(maxContacts: number): string {
  return `긴급 연락처는 최대 ${maxContacts}명까지 등록할 수 있어요.`;
}

export function guardianLimitMessage(maxContacts: number): string {
  return `보호자는 최대 ${maxContacts}명까지 등록할 수 있어요.`;
}

export enum MapResultMessages {
  LOAD_FAILED = "지도를 불러오지 못했어요. 네트워크 연결을 확인해 주세요. 안심 시설과 경로가 지도에 보이지 않을 수 있어요.",
  LINK_FAILED = "연결할 앱을 찾지 못했어요.",
}

export enum StartupMessages {
  SERVER_UNREACHABLE_TITLE = "서버에 연결할 수 없어요",
  SERVER_UNREACHABLE_BODY = "네트워크 상태를 확인한 뒤 다시 시도해 주세요.",
  RETRY = "다시 시도",
}

export enum AppExitMessages {
  BACK_AGAIN_TO_EXIT = "'뒤로' 버튼을 한 번 더 누르면 앱이 종료돼요.",
}

export enum NavigationExitMessages {
  TITLE = "길 안내를 종료할까요?",
  BODY = "종료하면 안내와 위치 공유가 멈춰요.",
  STAY = "계속 안내",
  LEAVE = "종료",
}

export enum ArrivalConfirmMessages {
  TITLE = "귀가를 완료할까요?",
  BODY = "완료하면 안내와 위치 공유가 끝나요.",
  CONFIRM = "귀가 완료",
  CANCEL = "아직이에요",
}
