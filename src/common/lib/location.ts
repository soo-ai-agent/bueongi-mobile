import * as Location from "expo-location";
import type { LatLng } from "../types/types";
import { LocationPermissionCheck, OriginFailureCode } from "../enums/location";
import { LocationResultMessages } from "../enums/messages";

export class CurrentOriginError extends Error {
  readonly code: OriginFailureCode;

  constructor(code: OriginFailureCode, message: string) {
    super(message);
    this.name = "CurrentOriginError";
    this.code = code;
  }
}

export async function checkLocationPermission(): Promise<LocationPermissionCheck> {
  try {
    const permission: Location.LocationPermissionResponse = await Location.getForegroundPermissionsAsync();
    switch (permission.status) {
      case Location.PermissionStatus.GRANTED:
        return LocationPermissionCheck.GRANTED;
      case Location.PermissionStatus.DENIED:
      case Location.PermissionStatus.UNDETERMINED:
        return LocationPermissionCheck.DENIED;
      default: {
        const unhandled: never = permission.status;
        return unhandled;
      }
    }
  } catch {
    return LocationPermissionCheck.CHECK_FAILED;
  }
}

export async function hasLocationPermission(): Promise<boolean> {
  const check: LocationPermissionCheck = await checkLocationPermission();
  return check === LocationPermissionCheck.GRANTED;
}

export async function stopIfNoLocationPermission(): Promise<void> {
  const check: LocationPermissionCheck = await checkLocationPermission();
  switch (check) {
    case LocationPermissionCheck.GRANTED:
      return;
    case LocationPermissionCheck.DENIED:
      throw new CurrentOriginError(OriginFailureCode.PERMISSION_DENIED, LocationResultMessages.PERMISSION_DENIED);
    case LocationPermissionCheck.CHECK_FAILED:
      throw new CurrentOriginError(OriginFailureCode.UNAVAILABLE, LocationResultMessages.PERMISSION_CHECK_FAILED);
    default: {
      const unhandled: never = check;
      return unhandled;
    }
  }
}

export async function getCurrentOrigin(): Promise<LatLng> {
  await stopIfNoLocationPermission();
  try {
    const position: Location.LocationObject = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.Balanced,
    });
    return { lat: position.coords.latitude, lng: position.coords.longitude };
  } catch {
    throw new CurrentOriginError(OriginFailureCode.UNAVAILABLE, LocationResultMessages.ORIGIN_UNAVAILABLE);
  }
}

export function getOriginErrorMessage(error: Error): string {
  if (error instanceof CurrentOriginError) {
    return error.message;
  }
  return LocationResultMessages.ORIGIN_RETRY_LATER;
}
