export enum MapWebViewMessageType {
  MARKER_CARD_HEIGHT = "poiCardHeight",
  MAP_LOAD_FAILED = "mapLoadFailed",
  OPEN_LINK = "openLink",
}

export enum MapResultMessages {
  LOAD_FAILED = "지도를 불러오지 못했어요. 네트워크 연결을 확인해 주세요. 안심 시설과 경로가 지도에 보이지 않을 수 있어요.",
  LINK_FAILED = "연결할 앱을 찾지 못했어요.",
}
