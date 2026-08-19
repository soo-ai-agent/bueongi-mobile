import type { MapMarkerType, MapWebViewMessageType } from "../enums/map";
import type { LatLng } from "./types";

export interface MapMarker extends LatLng {
  type: MapMarkerType;
  name?: string; // 출발·도착·현위치 마커이거나 원천에 관리기관 이름이 없으면 없음
  purpose?: string; // 설치목적을 주는 원천이 CCTV 뿐이라 그 밖의 마커에는 없음
  cameraCount?: number; // 카메라 대수를 주는 원천이 CCTV 뿐이라 그 밖의 마커에는 없음
  address?: string; // 출발·도착·현위치 마커이거나 원천에 소재지가 없으면 없음
  phone?: string; // 전화로 도움을 청할 수 있는 시설(지구대·파출소 등)이 아니면 없음
}

/** RN → 지도 문서 갱신 payload(경계 계약) — 문서의 `__update` 가 이 모양을 읽는다. */
export interface MapRenderPayload {
  center: LatLng;
  level: number;
  markers: MapMarker[];
  path: LatLng[];
  poiCardTop: number;
  fitBottom: number;
  fitTop: number;
  moving: boolean;
  showHeading: boolean;
  bubbleTitle: string;
  bubbleText: string;
}

/** WebView → RN 통지 — 시설 팝업 높이(닫힘 = 0), 지도 SDK 로드 실패, 팝업 링크 열기. */
export type MapWebViewMessage =
  | { type: MapWebViewMessageType.POI_CARD_HEIGHT; height: number }
  | { type: MapWebViewMessageType.MAP_LOAD_FAILED }
  | { type: MapWebViewMessageType.OPEN_LINK; url: string };
