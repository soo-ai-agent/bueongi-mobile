import type { LatLng, NativeDestination, RouteOption } from "../../common/types/types";
import type { MapMarker } from "../../common/types/map";
import { MapMarkerType } from "../../common/enums/map";
import { toMapMarker } from "./toMapMarker";

export function buildComparisonMarkers(
  previewRoute: RouteOption | undefined,
  destination: NativeDestination | undefined,
  origin: LatLng | undefined,
  currentPosition: LatLng | undefined,
): MapMarker[] {
  if (!destination) {
    return [];
  }
  const markers: MapMarker[] = (previewRoute?.markers ?? []).map(toMapMarker);
  if (markers.length === 0) {
    if (origin) {
      markers.push({ lat: origin.lat, lng: origin.lng, type: MapMarkerType.START });
    }
    markers.push({ lat: destination.lat, lng: destination.lng, type: MapMarkerType.END });
  }
  if (currentPosition) {
    markers.push({
      lat: currentPosition.lat, lng: currentPosition.lng, type: MapMarkerType.CURRENT_LOCATION
    });
  }
  return markers;
}
