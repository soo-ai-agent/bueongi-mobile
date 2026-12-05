import { MapMarkerType } from "../../common/enums/map";
import type { MapMarker } from "../../common/types/map";
import type { LatLng, RouteMarker } from "../../common/types/types";
import { toMapMarker } from "./toMapMarker";

export function pickSafetySpotMarkers(markers: RouteMarker[]): RouteMarker[] {
  return markers.filter((marker) => marker.type !== MapMarkerType.START && marker.type !== MapMarkerType.END);
}

export function buildNavigationMarkers(
  routeOrigin: LatLng,
  destination: LatLng,
  livePosition: LatLng,
  safetySpotMarkers: RouteMarker[],
): MapMarker[] {
  return [
    { lat: routeOrigin.lat, lng: routeOrigin.lng, type: MapMarkerType.START },
    { lat: destination.lat, lng: destination.lng, type: MapMarkerType.END },
    { lat: livePosition.lat, lng: livePosition.lng, type: MapMarkerType.CURRENT_LOCATION },
    ...safetySpotMarkers.map(toMapMarker),
  ];
}
