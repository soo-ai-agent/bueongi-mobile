export enum MapMarkerType {
  CCTV = "cctv",
  BELL = "bell",
  STORE = "store",
  POLICE = "police",
  SAFEHOUSE = "safehouse",
  /** 가로등 — 간선도로·차도를 비추는 도로 조명. */
  LAMP = "lamp",
  /** 보안등 — 골목·이면도로 방범 조명. 밝기 점수는 가로등과 합산하되 마커는 따로 찍는다. */
  SECURITY_LAMP = "security_lamp",
  /** 보행신호등(법정 명칭) — 조명이 아니라 교통시설이라 LAMP 와 분리한다. */
  PEDESTRIAN_SIGNAL = "pedestrian_signal",
  START = "start",
  END = "end",
  CURRENT_LOCATION = "me",
}

export enum MapBackButtonSize {
  REGULAR = "regular",
  LARGE = "large",
}

/** WebView → RN 메시지 구분 코드. 생산(WebView HTML 템플릿 보간)과 소비(handleMessage) 양쪽이 이 멤버를 참조한다. */
export enum MapWebViewMessageType {
  POI_CARD_HEIGHT = "poiCardHeight",
  MAP_LOAD_FAILED = "mapLoadFailed",
  /** 팝업의 전화·지도 링크 — WebView 안에서 열면 지도 문서가 통째로 대체되므로 RN 이 밖으로 연다. */
  OPEN_LINK = "openLink",
}
