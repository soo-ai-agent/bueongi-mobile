export enum MapMarkerType {
  CCTV = "cctv",
  BELL = "bell",
  STORE = "store",
  POLICE = "police",
  SAFEHOUSE = "safehouse",
  LAMP = "lamp",  // 가로등 — 간선도로·차도를 비추는 도로 조명.
  SECURITY_LAMP = "security_lamp",  // 보안등 — 골목·이면도로 방범 조명.
  START = "start",
  END = "end",
  CURRENT_LOCATION = "me",
}

export enum MapBackButtonSize {
  REGULAR = "regular",
  LARGE = "large",
}

export enum MapWebViewMessageType {
  POI_CARD_HEIGHT = "poiCardHeight",
  MAP_LOAD_FAILED = "mapLoadFailed",
  OPEN_LINK = "openLink",
}
