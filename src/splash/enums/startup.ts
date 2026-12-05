export enum StartupMessages {
  SERVER_UNREACHABLE_TITLE = "서버에 연결할 수 없어요",
  SERVER_UNREACHABLE_BODY = "네트워크 상태를 확인한 뒤 다시 시도해 주세요.",
  ABROAD_TITLE = "한국에서만 이용할 수 있어요",
  ABROAD_BODY = "부엉이는 국내 귀갓길만 안내해요. 한국에서 다시 열어 주세요.",
  RETRY = "다시 시도",
  CONNECTING_SERVER = "서버에 연결하고 있어요",
  CHECKING_LOCATION = "현재 위치를 확인하고 있어요",
  STARTING_SOON = "곧 시작할게요",
}

export enum StartupState {
  CONNECTING_SERVER = "CONNECTING_SERVER",
  CHECKING_LOCATION = "CHECKING_LOCATION",
  PASSED = "PASSED",
  ABROAD = "ABROAD",
  SERVER_UNREACHABLE = "SERVER_UNREACHABLE",
  UPDATE_REQUIRED = "UPDATE_REQUIRED",
}

export enum GpsRegion {
  CHECKING = "CHECKING",
  KOREA = "KOREA",
  ABROAD = "ABROAD",
  UNKNOWN = "UNKNOWN",
  NO_PERMISSION = "NO_PERMISSION",
}

export enum UpdateMessages {
  FORCE_TITLE = "새 버전 업데이트가 필요해요",
  FORCE_BODY = "지금 버전은 더 이상 지원되지 않아요. 스토어에서 업데이트한 뒤 다시 열어 주세요.",
  GO_TO_STORE = "스토어로 이동",
  RECOMMEND_TITLE = "새 버전이 나왔어요",
  RECOMMEND_BODY = "더 안정적인 새 버전으로 업데이트할 수 있어요.",
  RECOMMEND_CONFIRM = "업데이트",
  RECOMMEND_LATER = "나중에",
  STORE_OPEN_FAILED = "스토어를 열지 못했어요. 스토어에서 '부엉이'를 검색해 주세요.",
}
