import type { LatLng } from "../../common/types/types";
import { NO_MARKER_FOCUS } from "./map";
import type { MapOtherRoute, MapOptions } from "../types/map";

const NO_PATH: LatLng[] = [];
const NO_OTHER_ROUTES: MapOtherRoute[] = [];

function skipMarkerCardHeight(): void {}

function skipRouteToMarker(): void {}

function skipCenterPick(): void {}

function skipPositionAddress(): void {}

export const BASIC_MAP: MapOptions = {
  path: NO_PATH,
  isCurrentLocationMoving: false,
  shouldShowDirection: false,
  currentLocationBubbleTitle: "",
  currentLocationBubbleText: "",
  deviceDirection: 0,
  shouldShowLocationControls: false,
  locationControlsBottomInset: 0,
  markerCardTopInset: 0,
  markerCardBottomInset: 0,
  isMarkerCardAtBottom: false,
  fitPathBottomInset: 0,
  onMarkerCardHeightChange: skipMarkerCardHeight,
  onRouteToMarker: skipRouteToMarker,
  otherRoutes: NO_OTHER_ROUTES,
  pickedRouteLabel: "",
  isCenterPickEnabled: false,
  onCenterPick: skipCenterPick,
  isPositionAddressEnabled: false,
  onPositionAddress: skipPositionAddress,
  focusedMarkerType: NO_MARKER_FOCUS,
};
