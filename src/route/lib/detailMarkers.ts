import { MapMarkerType } from "../../common/enums/map";
import type { MapMarker } from "../../common/types/map";
import type { LatLng, RouteMarker } from "../../common/types/types";
import { toMapMarker } from "./toMapMarker";

export function buildDetailMarkers(routeMarkers: RouteMarker[], origin: LatLng, destination: LatLng): MapMarker[] {
  if (routeMarkers.length > 0) {
    return routeMarkers.map(toMapMarker);
  }
  return [
    { lat: origin.lat, lng: origin.lng, type: MapMarkerType.START },
    { lat: destination.lat, lng: destination.lng, type: MapMarkerType.END },
  ];
}
