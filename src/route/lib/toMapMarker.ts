import type { MapMarker } from "../../common/types/map";
import type { RouteMarker } from "../../common/types/types";

export function makeMapMarker(marker: RouteMarker): MapMarker {
  return {
    lat: marker.lat,
    lng: marker.lng,
    type: marker.type,
    name: marker.name,
    usedFor: marker.usedFor,
    cameraCount: marker.cameraCount,
    address: marker.address,
    phone: marker.phone,
  };
}
