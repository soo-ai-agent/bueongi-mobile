import type { MapWebViewMessageType } from "../enums/map";
import type { MapMarkerType } from "../../common/enums/map";
import type { MapMarker } from "../../common/types/map";
import type { LatLng } from "../../common/types/types";

export interface MapCenterPick extends LatLng {
  address: string;
}

export interface MapAlternativeRoute {
  id: string;
  path: LatLng[];
  label: string;
}

export interface MapFocusTarget {
  type: MapMarkerType;
  requestId: number;
}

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
  alternativeRoutes: MapAlternativeRoute[];
  selectedRouteLabel: string;
  isCenterPickEnabled: boolean;
  isPositionAddressEnabled: boolean;
  focusedMarkerType: MapFocusTarget;
}

export interface MapRoutePlace extends LatLng {
  name: string;
  address: string;
}

export type MapWebViewMessage =
  | { type: MapWebViewMessageType.MARKER_CARD_HEIGHT; height: number }
  | { type: MapWebViewMessageType.MAP_LOAD_FAILED }
  | { type: MapWebViewMessageType.ROUTE_TO_MARKER; place: MapRoutePlace }
  | { type: MapWebViewMessageType.CENTER_PICK; center: MapCenterPick }
  | { type: MapWebViewMessageType.POSITION_ADDRESS; address: string }
  | { type: MapWebViewMessageType.UNRECOGNIZED };

export interface MapOptions {
  path: LatLng[];
  isCurrentLocationMoving: boolean;
  shouldShowHeadingIndicator: boolean;
  currentLocationBubbleTitle: string;
  currentLocationBubbleText: string;
  deviceDirection: number;
  shouldShowLocationControls: boolean;
  locationControlsBottomInset: number;
  markerCardTopInset: number;
  markerCardBottomInset: number;
  isMarkerCardDocked: boolean;
  fitPathBottomInset: number;
  onMarkerCardHeightChange: (height: number) => void;
  onRouteToMarker: (place: MapRoutePlace) => void;
  alternativeRoutes: MapAlternativeRoute[];
  selectedRouteLabel: string;
  isCenterPickEnabled: boolean;
  onCenterPick: (center: MapCenterPick) => void;
  isPositionAddressEnabled: boolean;
  onPositionAddress: (address: string) => void;
  focusedMarkerType: MapFocusTarget;
}
