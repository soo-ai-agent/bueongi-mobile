export enum NavigationExitMessages {
  TITLE = "길 안내를 종료할까요?",
  BODY = "종료하면 안내와 위치 공유가 멈춰요.",
  STAY = "계속 안내",
  LEAVE = "종료",
}

export enum ArrivalConfirmMessages {
  TITLE = "목적지에 도착했나요?",
  BODY = "완료하면 안내와 위치 공유가 끝나요.",
  CONFIRM = "도착 완료",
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
  EXIT_ICON = "‹",
  GUARDIAN_WATCHING = "부엉이 동행 중 · 보호자가 위치를 보고 있어요",
  LATE_TITLE = "도착 예정 시간이 지났어요",
  LATE_DESCRIPTION = "아직 이동 중이라면 보호자에게 상황을 알려 주세요.",
  LATE_NOTIFY = "↗ 보호자에게 알리기",
  LATE_CLOSE_LABEL = "알림 닫기",
  LATE_CLOSE = "닫기",
  EMERGENCY = "긴급 도움",
  EMERGENCY_ICON = "!",
  MINUTES_UNIT = "분",
  ALMOST_THERE = "거의 다 왔어요",
  SHARE_LABEL = "보호자에게 위치 링크 공유",
  SHARE = "↗ 공유",
  ARRIVED = "⌂ 도착 완료",
}

export function minutesMetaOf(distanceText: string): string {
  return `남음 (${distanceText})`;
}

export function almostMetaOf(distanceText: string): string {
  return `(${distanceText})`;
}
