import { UserLocationStatus } from "../../common/enums/location";
import { MapMarkerType } from "../../common/enums/map";
import { positionMarker } from "../../common/lib/mapMarker";
import type { MapMarker } from "../../common/types/map";
import type { LatLng, UserLocation } from "../../common/types/types";
import { DEFAULT_MAP_CENTER } from "../../map/enums/map";

export interface HomeMap {
  center: LatLng;
  markers: MapMarker[];
  isLocated: boolean;
  isMoving: boolean;
}

export function locationFailureMessageOf(userLocation: UserLocation): string {
  switch (userLocation.status) {
    case UserLocationStatus.WAITING:
      return "";
    case UserLocationStatus.LOCATED:
    case UserLocationStatus.FAILED:
      return userLocation.failureMessage;
    default: {
      const unhandled: never = userLocation;
      return unhandled;
    }
  }
}

export function homeMapOf(userLocation: UserLocation): HomeMap {
  if (userLocation.status !== UserLocationStatus.LOCATED) {
    return { center: DEFAULT_MAP_CENTER, markers: [], isLocated: false, isMoving: false };
  }

  return {
    center: userLocation.position,
    markers: [positionMarker(MapMarkerType.CURRENT_LOCATION, userLocation.position)],
    isLocated: true,
    isMoving: userLocation.isMoving,
  };
}
