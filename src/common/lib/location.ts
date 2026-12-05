import * as Location from "expo-location";
import type { LatLng } from "../types/types";
import { OriginFailureCode } from "../enums/location";
import { LocationResultMessages } from "../enums/messages";

export class CurrentOriginError extends Error {
  readonly code: OriginFailureCode;

  constructor(code: OriginFailureCode, message: string) {
    super(message);
    this.name = "CurrentOriginError";
    this.code = code;
  }
}
export async function getCurrentOrigin(): Promise<LatLng> {
  let permission: Location.LocationPermissionResponse;
  try {
    permission = await Location.getForegroundPermissionsAsync();
  } catch {
    throw new CurrentOriginError(OriginFailureCode.UNAVAILABLE, LocationResultMessages.PERMISSION_CHECK_FAILED);
  }
  if (permission.status !== Location.PermissionStatus.GRANTED) {
    throw new CurrentOriginError(OriginFailureCode.PERMISSION_DENIED, LocationResultMessages.PERMISSION_DENIED);
  }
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
