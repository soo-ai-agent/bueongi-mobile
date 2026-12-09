export enum ConsentStatus {
  CHECKING = "CHECKING",
  REQUIRED = "REQUIRED",
  AGREED = "AGREED",
}

export enum ConsentItemKey {
  TERMS = "TERMS",
  COLLECT = "COLLECT",
  PROVIDE = "PROVIDE",
  ADS = "ADS",
}

export enum ConsentLabel {
  BACK = "뒤로",
  TITLE = "서비스 이용에 동의해 주세요",
  DESCRIPTION = "내 위치를 다루는 서비스라서 아래 동의가 필요해요.",
  ALL = "전체 동의",
  ALL_SUBTITLE = "선택 항목도 함께 동의해요",
  REQUIRED_TAG = "(필수)",
  OPTIONAL_TAG = "(선택)",
  VIEW = "보기",
  AGREE = "동의하고 시작하기",
}
