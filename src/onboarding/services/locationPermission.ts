import { Linking } from "react-native";
import * as Location from "expo-location";
import { LocationPermissionStatus } from "../enums/locationPermission";

export async function readLocationPermissionStatus(): Promise<LocationPermissionStatus> {
  try {
    const permission: Location.LocationPermissionResponse = await Location.getForegroundPermissionsAsync();
    return permission.canAskAgain ? LocationPermissionStatus.CAN_ASK : LocationPermissionStatus.NEEDS_SETTINGS;
  } catch {
    return LocationPermissionStatus.CAN_ASK;
  }
}

export async function requestLocationPermission(): Promise<void> {
  try {
    await Location.requestForegroundPermissionsAsync();
  } catch {
    return;
  }
}

export function openLocationSettings(): void {
  void Linking.openSettings();
}
