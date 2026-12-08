import { MapMarkerType } from "../../common/enums/map";
import { makePositionMarker } from "../../common/lib/mapMarker";
import type { MapMarker } from "../../common/types/map";
import type { LatLng, RouteMarker } from "../../common/types/types";
import { makeMapMarker } from "./toMapMarker";

export function pickSafetySpotMarkers(markers: RouteMarker[]): RouteMarker[] {
  return markers.filter(
    (marker: RouteMarker) => marker.type !== MapMarkerType.START && marker.type !== MapMarkerType.END,
  );
}

export function makeNavigationMarkers(
  routeOrigin: LatLng,
  destination: LatLng,
  livePosition: LatLng,
  safetySpotMarkers: RouteMarker[],
): MapMarker[] {
  return [
    makePositionMarker(MapMarkerType.START, routeOrigin),
    makePositionMarker(MapMarkerType.END, destination),
    makePositionMarker(MapMarkerType.CURRENT_LOCATION, livePosition),
    ...safetySpotMarkers.map(makeMapMarker),
  ];
}
