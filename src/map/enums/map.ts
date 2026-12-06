import { MapMarkerType } from "../../common/enums/map";
import type { MapFocusTarget } from "../types/map";
import type { LatLng } from "../../common/types/types";

export enum MapWebViewMessageType {
  MARKER_CARD_HEIGHT = "markerCardHeight",
  MAP_LOAD_FAILED = "mapLoadFailed",
  ROUTE_TO_MARKER = "routeToMarker",
  CENTER_PICK = "centerPick",
  POSITION_ADDRESS = "positionAddress",
  UNRECOGNIZED = "unrecognized",
}

export enum MapResultMessages {
  LOAD_FAILED = "지도를 불러오지 못했어요. 네트워크 연결을 확인해 주세요. 안심 시설과 경로가 지도에 보이지 않을 수 있어요.",
}

export enum MapControlLabel {
  KEY_MISSING = "지도 키(kakaoJsKey)가 설정되지 않았습니다.",
  KEY_MISSING_HINT = ".env 의 EXPO_PUBLIC_KAKAO_JS_KEY 에 Kakao JS 키를 넣어주세요.",
  ZOOM_IN = "지도 확대",
  ZOOM_OUT = "지도 축소",
  MOVE_TO_CURRENT_LOCATION = "현재 위치로 이동",
  ROTATE_TO_HEADING = "휴대폰 방향으로 지도 회전",
}

export enum MarkerCardLabel {
  CLOSE = "닫기",
  NAME = "이름",
  ADDRESS = "주소",
  ROUTE_HERE = "여기로 길안내",
  SOURCE_NOTE = "공공데이터 기준이라 실제와 다를 수 있어요.",
  FROM_ME_PREFIX = "내 위치에서 ",
  AHEAD_PREFIX = "경로 옆 · 약 ",
  AHEAD_SUFFIX = " 앞",
  PASSED = "지나온 길",
}

export const DEFAULT_MAP_CENTER: LatLng = { lat: 37.5665, lng: 126.978 };
export const NO_MARKER_FOCUS: MapFocusTarget = { type: MapMarkerType.CURRENT_LOCATION, requestId: 0 };
