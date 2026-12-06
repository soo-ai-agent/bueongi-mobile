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
  markerCardBottomInset: number;
  isMarkerCardDocked: boolean;
  fitPathBottomInset: number;
}

export interface MapRoutePlace extends LatLng {
  name: string;
  address: string;
}

export type MapWebViewMessage =
  | { type: MapWebViewMessageType.MARKER_CARD_HEIGHT; height: number }
  | { type: MapWebViewMessageType.MAP_LOAD_FAILED }
  | { type: MapWebViewMessageType.ROUTE_TO_MARKER; place: MapRoutePlace }
  | { type: MapWebViewMessageType.UNRECOGNIZED };
