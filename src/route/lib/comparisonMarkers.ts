import type { LatLng, UserLocation, DestinationSelection } from "../../common/types/types";
import type { MapMarker } from "../../common/types/map";
import { MapMarkerType } from "../../common/enums/map";
import { positionMarker } from "../../common/lib/mapMarker";
import { UserLocationStatus } from "../../common/enums/location";
import { DEFAULT_MAP_CENTER } from "../../map/enums/map";
import { OriginStatus } from "../enums/origin";
import type { OriginState } from "../types/origin";
import type { PreviewRoute } from "../types/routeComparison";
import { toMapMarker } from "./toMapMarker";

export function buildComparisonMarkers(
  previewRoute: PreviewRoute,
  destination: DestinationSelection,
  originState: OriginState,
  userLocation: UserLocation,
): MapMarker[] {
  if (!destination.isSelected) {
    return [];
  }

  const markers: MapMarker[] = [];
  if (previewRoute.hasRoute) {
    for (const marker of previewRoute.route.markers) {
      const mapMarker: MapMarker = toMapMarker(marker);
      markers.push(mapMarker);
    }
  }

  if (markers.length === 0) {
    if (originState.status === OriginStatus.READY) {
      const start: MapMarker = positionMarker(MapMarkerType.START, originState.origin.position);
      markers.push(start);
    }
    const end: MapMarker = positionMarker(MapMarkerType.END, destination.destination);
    markers.push(end);
  }

  if (userLocation.status === UserLocationStatus.LOCATED) {
    const current: MapMarker = positionMarker(MapMarkerType.CURRENT_LOCATION, userLocation.position);
    markers.push(current);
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
