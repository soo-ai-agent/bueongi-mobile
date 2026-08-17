export enum MapMarkerType {
  CCTV = "cctv",
  BELL = "bell",
  STORE = "store",
  POLICE = "police",
  SAFEHOUSE = "safehouse",
  LAMP = "lamp",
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
}
