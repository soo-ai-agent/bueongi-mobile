import type { MapWebViewMessageType } from "../enums/map";
import type { MapMarker } from "../../common/types/map";
import type { LatLng } from "../../common/types/types";

export interface MapRenderPayload {
  center: LatLng;
  level: number;
  markers: MapMarker[];
  path: LatLng[];
  isCurrentLocationMoving: boolean;
  shouldShowHeadingIndicator: boolean;
  currentLocationBubbleTitle: string;
  currentLocationBubbleText: string;
  markerCardTopInset: number;
  fitPathBottomInset: number;
}

export type MapWebViewMessage =
  | { type: MapWebViewMessageType.MARKER_CARD_HEIGHT; height: number }
  | { type: MapWebViewMessageType.MAP_LOAD_FAILED }
  | { type: MapWebViewMessageType.OPEN_LINK; url: string }
  | { type: MapWebViewMessageType.UNRECOGNIZED };
