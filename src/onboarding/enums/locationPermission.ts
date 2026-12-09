export enum LocationPermissionLabel {
  TITLE = "위치 권한이 필요해요",
  DESCRIPTION = "위치는 아래 두 가지에만 써요.",
  GUIDE_TITLE = "길안내",
  GUIDE_TEXT = "지금 있는 곳에서 안전한 길을 찾아요.",
  SHARE_TITLE = "보호자에게 위치 보여 주기",
  SHARE_TEXT = "휴대폰 화면이 꺼져 있어도 위치를 보내야 해서 ",
  SHARE_STRONG_TEXT = "항상 허용",
  SHARE_TEXT_AFTER = "을 골라 주세요.",
  FOOTNOTE = "위치는 길안내와 공유 중에만 써요. 귀가 완료를 누르면 공유가 바로 끝나요.",
  ALLOW = "위치 권한 허용하기",
  OPEN_SETTINGS = "설정 열기",
  LATER = "나중에",
  SETTINGS_HINT = "위치 권한이 꺼져 있어요. 설정에서 위치를 허용하면 바로 시작할 수 있어요.",
}

export enum LocationPermissionStatus {
  CHECKING = "CHECKING",
  GRANTED = "GRANTED",
  CAN_ASK = "CAN_ASK",
  NEEDS_SETTINGS = "NEEDS_SETTINGS",
}
