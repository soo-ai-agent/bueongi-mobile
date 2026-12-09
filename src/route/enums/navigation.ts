export enum NavigationExitMessages {
  TITLE = "길 안내를 종료할까요?",
  BODY = "종료하면 안내와 위치 공유가 멈춰요.",
  STAY = "계속 안내받기",
  LEAVE = "안내 종료",
}

export enum ArrivalConfirmMessages {
  NEAR_TITLE = "도착했나요?",
  NEAR_BODY = "귀가 완료를 누르면 보호자 공유도 끝나요.",
  NEAR_CONFIRM = "귀가 완료",
  NEAR_CANCEL = "아직이에요",
  FAR_BODY = "공유를 끝내면 보호자가 더는 위치를 볼 수 없어요.",
  FAR_STAY = "계속 안내받기",
  FAR_END = "공유 끝내기",
}

export enum RouteBannerMessages {
  REROUTE_FAILED = "새 경로를 찾지 못했어요 · 원래 경로로 안내 중이에요",
}

export const NAVIGATION_MAP_LEVEL: number = 1;

export enum BannerTone {
  DANGER = "DANGER",
  WARNING = "WARNING",
}

export enum NavigationMode {
  GUIDING = "GUIDING",
  NEAR_DESTINATION = "NEAR_DESTINATION",
  REROUTING = "REROUTING",
  WEAK_GPS = "WEAK_GPS",
}

export enum ShareNoticeTone {
  NOT_SHARED = "NOT_SHARED",
  SHARED = "SHARED",
  WATCHED = "WATCHED",
}

export enum NavigationLabel {
  EXIT = "길 안내 종료",
  OWL_WITH = "부엉이 동행 중",
  GUARDIAN_WATCHING = "보호자가 함께 지켜보고 있어요",
  GUARDIAN_WATCHING_DESCRIPTION = "방금 공유 링크를 열었어요. 부엉이도 계속 옆에 있을게요.",
  WATCHING_CLOSE = "알림 닫기",
  EMERGENCY = "112 긴급 신고",
  EMERGENCY_NUMBER = "112",
  EMERGENCY_REPORT = "신고",
  EMERGENCY_BUTTON = "112 신고",
  ALMOST_THERE = "거의 다 왔어요",
  NOT_SHARED = "아직 아무에게도 위치를 보내지 않았어요",
  SHARED = "보호자가 링크로 내 위치를 볼 수 있어요",
  WATCHED = "보호자가 지금 보고 있어요",
  SHARE = "보호자에게 링크 보내기",
  SHARE_AGAIN = "링크 다시 보내기",
  ARRIVED = "귀가 완료",
  REROUTING_CAPTION = "경로를 벗어났어요",
  REROUTING_HEADLINE = "가까운 안심 경로를 다시 찾고 있어요",
  REROUTING_SHARE = "보호자에게는 지금 위치가 계속 보여요",
  BACK_TO_ROUTE = "원래 경로로 돌아가기",
  WEAK_GPS_CAPTION = "위치 신호가 약해요",
  WEAK_GPS_HEADLINE = "보호자에게는 마지막 위치가 보여요",
  WEAK_GPS_HINT = "큰길이나 밝은 곳으로 나가면 잡혀요.",
  CHIPS = "이 길 주변 안전시설",
  CHIP_UNKNOWN = "—",
  CHIP_UNKNOWN_LABEL = "정보 없음",
}

export enum SafetyChipLabel {
  CCTV = "CCTV",
  BELL = "안전 비상벨",
  STORE = "편의점",
  POLICE = "지구대·파출소",
  SAFEHOUSE = "여성안심지킴이집",
  LAMP = "가로등",
  SECURITY_LAMP = "보안등",
}

export function getArrivalText(minutesLeft: number): string {
  return `도착까지 약 ${minutesLeft}분`;
}

export function getRemainingInformation(destinationName: string, distanceText: string): string {
  return `${destinationName}까지 ${distanceText} 남았어요`;
}

export function getNearDistance(destinationName: string, distanceText: string): string {
  return `${destinationName}까지 ${distanceText}`;
}

export function getFarArrivalTitle(distanceText: string): string {
  return `아직 목적지까지 ${distanceText} 남았어요`;
}

export function getAwayFromDestination(destinationName: string, distanceText: string): string {
  return `${destinationName}에서 약 ${distanceText} 떨어진 곳`;
}

export function getLastSentAgo(minutes: number): string {
  return `마지막 위치를 보낸 지 ${minutes}분 지났어요`;
}

export function getUnknownSpotNotice(labels: string): string {
  return `이 구간은 ${labels} 정보가 없어요`;
}
