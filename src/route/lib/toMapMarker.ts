import type { MapMarker } from "../../common/types/map";
import type { RouteMarker } from "../../common/types/types";

export function toMapMarker(marker: RouteMarker): MapMarker {
  return {
    lat: marker.lat,
    lng: marker.lng,
    type: marker.type,
    name: marker.name,
    purpose: marker.purpose,
    cameraCount: marker.cameraCount,
    address: marker.address,
    phone: marker.phone,
  };
}
