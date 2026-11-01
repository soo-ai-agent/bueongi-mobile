import type { LatLng, NativeDestination, RouteOption } from "../../common/types/types";
import type { MapMarker } from "../../common/types/map";
import { MapMarkerType } from "../../common/enums/map";
import { toMapMarker } from "./toMapMarker";

/** 경로 비교 지도의 마커 — 경로 마커가 없으면 출발·도착만, 현재 위치는 항상 덧붙인다. */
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
