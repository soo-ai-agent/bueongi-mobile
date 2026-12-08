import { MapMarkerType } from "../../common/enums/map";
import { positionMarker } from "../../common/lib/mapMarker";
import type { MapMarker } from "../../common/types/map";
import type { LatLng, RouteMarker } from "../../common/types/types";
import { toMapMarker } from "./toMapMarker";

export function pickSafetySpotMarkers(markers: RouteMarker[]): RouteMarker[] {
  return markers.filter(
    (marker: RouteMarker) => marker.type !== MapMarkerType.START && marker.type !== MapMarkerType.END,
  );
}

export function buildNavigationMarkers(
  routeOrigin: LatLng,
  destination: LatLng,
  livePosition: LatLng,
  safetySpotMarkers: RouteMarker[],
): MapMarker[] {
  return [
    positionMarker(MapMarkerType.START, routeOrigin),
    positionMarker(MapMarkerType.END, destination),
    positionMarker(MapMarkerType.CURRENT_LOCATION, livePosition),
    ...safetySpotMarkers.map(toMapMarker),
  ];
}
