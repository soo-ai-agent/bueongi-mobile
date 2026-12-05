import type { LatLng, RouteOption, UserLocation } from "../../common/types/types";
import type { MapMarker } from "../../common/types/map";
import { MapMarkerType } from "../../common/enums/map";
import { UserLocationStatus } from "../../common/enums/location";
import type { DestinationSelection } from "../../place/types/place";
import { DEFAULT_MAP_CENTER } from "../../map/enums/map";
import { OriginStatus } from "../enums/origin";
import type { OriginState } from "../types/origin";
import { toMapMarker } from "./toMapMarker";

export function buildComparisonMarkers(
  previewRoute: RouteOption | undefined,
  destination: DestinationSelection,
  originState: OriginState,
  userLocation: UserLocation,
): MapMarker[] {
  if (!destination.isSelected) {
    return [];
  }
  const markers: MapMarker[] = (previewRoute?.markers ?? []).map(toMapMarker);
  if (markers.length === 0) {
    if (originState.status === OriginStatus.READY) {
      const origin: LatLng = originState.origin.position;
      markers.push({ lat: origin.lat, lng: origin.lng, type: MapMarkerType.START });
    }
    markers.push({ lat: destination.destination.lat, lng: destination.destination.lng, type: MapMarkerType.END });
  }
  if (userLocation.status === UserLocationStatus.LOCATED) {
    markers.push({
      lat: userLocation.position.lat, lng: userLocation.position.lng, type: MapMarkerType.CURRENT_LOCATION
    });
  }
  return markers;
}

export function pickComparisonMapCenter(
  originState: OriginState,
  userLocation: UserLocation,
  destination: DestinationSelection,
): LatLng {
  if (originState.status === OriginStatus.READY) {
    return originState.origin.position;
  }
  if (userLocation.status === UserLocationStatus.LOCATED) {
    return userLocation.position;
  }
  if (destination.isSelected) {
    return { lat: destination.destination.lat, lng: destination.destination.lng };
  }
  return DEFAULT_MAP_CENTER;
}
