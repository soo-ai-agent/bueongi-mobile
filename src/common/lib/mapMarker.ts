import type { MapMarkerType } from "../enums/map";
import type { MapMarker } from "../types/map";
import type { LatLng } from "../types/types";

export function makePositionMarker(type: MapMarkerType, position: LatLng): MapMarker {
  return { lat: position.lat, lng: position.lng, type, name: "", purpose: "", cameraCount: 0, address: "", phone: "" };
}
