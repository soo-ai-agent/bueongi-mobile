import { MapMarkerType } from "../../common/enums/map";
import { positionMarker } from "../../common/lib/mapMarker";
import type { MapMarker } from "../../common/types/map";
import type { LatLng, RouteMarker } from "../../common/types/types";
import { toMapMarker } from "./toMapMarker";

export function buildDetailMarkers(routeMarkers: RouteMarker[], origin: LatLng, destination: LatLng): MapMarker[] {
  if (routeMarkers.length > 0) {
    return routeMarkers.map(toMapMarker);
  }
  return [
    positionMarker(MapMarkerType.START, origin),
    positionMarker(MapMarkerType.END, destination),
  ];
}
