import type { MapWebViewMessageType } from "../enums/map";
import type { MapMarker } from "../../common/types/map";
import type { LatLng } from "../../common/types/types";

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

export type MapWebViewMessage =
  | { type: MapWebViewMessageType.MARKER_CARD_HEIGHT; height: number }
  | { type: MapWebViewMessageType.MAP_LOAD_FAILED }
  | { type: MapWebViewMessageType.OPEN_LINK; url: string };
