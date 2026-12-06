export enum NavigationExitMessages {
  TITLE = "길 안내를 종료할까요?",
  BODY = "종료하면 안내와 위치 공유가 멈춰요.",
  STAY = "계속 안내받기",
  LEAVE = "안내 종료",
}

export enum ArrivalConfirmMessages {
  TITLE = "도착했나요?",
  BODY = "귀가 완료를 누르면 보호자 공유도 끝나요.",
  CONFIRM = "귀가 완료",
  CANCEL = "아직이에요",
}

export enum RouteBannerMessages {
  REROUTE_FAILED = "새 경로를 찾지 못했어요 · 원래 경로로 안내 중이에요",
}

export const NAVIGATION_MAP_LEVEL: number = 1;

export enum LateArrivalCardStep {
  WAITING = "WAITING",
  OPEN = "OPEN",
  DISMISSED = "DISMISSED",
}

export enum BannerTone {
  DANGER = "DANGER",
  WARNING = "WARNING",
}

export enum NavigationLabel {
  EXIT = "길 안내 종료",
  OWL_WITH = "부엉이 동행 중",
  GUARDIAN_WATCHING = "보호자가 함께 지켜보고 있어요",
  GUARDIAN_WATCHING_DESCRIPTION = "부엉이도 계속 옆에 있을게요.",
  LATE_TITLE = "도착 예정 시간이 지났어요",
  LATE_DESCRIPTION = "아직 이동 중이라면 보호자에게 상황을 알려 주세요.",
  LATE_NOTIFY = "보호자에게 알리기",
  LATE_CLOSE_LABEL = "알림 닫기",
  LATE_CLOSE = "닫기",
  EMERGENCY = "112 신고",
  EMERGENCY_NUMBER = "112",
  EMERGENCY_REPORT = "신고",
  ALMOST_THERE = "거의 다 왔어요",
  NOT_SHARED = "아직 아무에게도 위치를 보내지 않았어요",
  SHARED = "보호자가 링크로 내 위치를 볼 수 있어요",
  WATCHED = "보호자가 지금 보고 있어요",
  SHARE = "보호자에게 링크 보내기",
  SHARE_AGAIN = "링크 다시 보내기",
  ARRIVED = "귀가 완료",
}

export function etaTextOf(minutesLeft: number): string {
  return `도착까지 약 ${minutesLeft}분`;
}

export function remainingMetaOf(distanceText: string): string {
  return `목적지까지 ${distanceText} 남았어요`;
}

export function farArrivalTitleOf(distanceText: string): string {
  return `아직 목적지까지 ${distanceText} 남았어요`;
}
