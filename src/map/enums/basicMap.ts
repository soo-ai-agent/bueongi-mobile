import type { LatLng } from "../../common/types/types";
import { NO_MARKER_FOCUS } from "./map";
import type { MapAlternativeRoute, MapOptions } from "../types/map";

const NO_PATH: LatLng[] = [];
const NO_ALTERNATIVE_ROUTES: MapAlternativeRoute[] = [];

function skipMarkerCardHeight(): void {}

function skipRouteToMarker(): void {}

function skipCenterPick(): void {}

function skipPositionAddress(): void {}

export const BASIC_MAP: MapOptions = {
  path: NO_PATH,
  isCurrentLocationMoving: false,
  shouldShowHeadingIndicator: false,
  currentLocationBubbleTitle: "",
  currentLocationBubbleText: "",
  deviceDirection: 0,
  shouldShowLocationControls: false,
  locationControlsBottomInset: 0,
  markerCardTopInset: 0,
  markerCardBottomInset: 0,
  isMarkerCardDocked: false,
  fitPathBottomInset: 0,
  onMarkerCardHeightChange: skipMarkerCardHeight,
  onRouteToMarker: skipRouteToMarker,
  alternativeRoutes: NO_ALTERNATIVE_ROUTES,
  selectedRouteLabel: "",
  isCenterPickEnabled: false,
  onCenterPick: skipCenterPick,
  isPositionAddressEnabled: false,
  onPositionAddress: skipPositionAddress,
  focusedMarkerType: NO_MARKER_FOCUS,
};
