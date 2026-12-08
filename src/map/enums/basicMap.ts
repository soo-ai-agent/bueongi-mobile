import type { LatLng } from "../../common/types/types";
import { NO_MARKER_FOCUS } from "./map";
import type { MapAlternativeRoute, MapOptions } from "../types/map";

const NO_PATH: LatLng[] = [];
const NO_ALTERNATIVE_ROUTES: MapAlternativeRoute[] = [];

function ignoreMarkerCardHeight(): void {}

function ignoreRouteToMarker(): void {}

function ignoreCenterPick(): void {}

function ignorePositionAddress(): void {}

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
  onMarkerCardHeightChange: ignoreMarkerCardHeight,
  onRouteToMarker: ignoreRouteToMarker,
  alternativeRoutes: NO_ALTERNATIVE_ROUTES,
  selectedRouteLabel: "",
  isCenterPickEnabled: false,
  onCenterPick: ignoreCenterPick,
  isPositionAddressEnabled: false,
  onPositionAddress: ignorePositionAddress,
  focusedMarkerType: NO_MARKER_FOCUS,
};
