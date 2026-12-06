export enum LocationPermissionLabel {
  EMOJI = "🎯",
  TITLE = "위치 권한을 켜 주세요",
  DESCRIPTION = "지금 있는 곳부터 길 안내를 시작하고,\n가까운 파출소도 찾아드려요.",
  ALLOW = "위치 권한 허용",
  OPEN_SETTINGS = "설정 열기",
  LATER = "나중에 할게요",
  SETTINGS_HINT = "위치 권한이 꺼져 있어요. 설정에서 위치를 허용하면 바로 시작할 수 있어요.",
}

export enum LocationPermissionStatus {
  CHECKING = "CHECKING",
  GRANTED = "GRANTED",
  CAN_ASK = "CAN_ASK",
  NEEDS_SETTINGS = "NEEDS_SETTINGS",
}
