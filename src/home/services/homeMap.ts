import { Linking } from "react-native";
import { UserLocationStatus } from "../../common/enums/location";
import { LocationResultMessages } from "../../common/enums/messages";
import { MapMarkerType } from "../../common/enums/map";
import { makePositionMarker } from "../../common/lib/mapMarker";
import type { MapMarker } from "../../common/types/map";
import type { LatLng, UserLocation } from "../../common/types/types";
import { DEFAULT_MAP_CENTER } from "../../map/enums/map";

export interface HomeMap {
  center: LatLng;
  markers: MapMarker[];
  isLocated: boolean;
  isMoving: boolean;
}

export function isLocationPermissionOff(userLocation: UserLocation): boolean {
  return userLocation.status === UserLocationStatus.FAILED
    && userLocation.failureMessage === LocationResultMessages.PERMISSION_DENIED;
}

export function openAppSettings(): void {
  void Linking.openSettings();
}

export function getLocationFailure(userLocation: UserLocation): string {
  if (isLocationPermissionOff(userLocation)) {
    return "";
  }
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

export function getHomeMap(userLocation: UserLocation): HomeMap {
  if (userLocation.status !== UserLocationStatus.LOCATED) {
    return { center: DEFAULT_MAP_CENTER, markers: [], isLocated: false, isMoving: false };
  }

  return {
    center: userLocation.position,
    markers: [makePositionMarker(MapMarkerType.CURRENT_LOCATION, userLocation.position)],
    isLocated: true,
    isMoving: userLocation.isMoving,
  };
}
