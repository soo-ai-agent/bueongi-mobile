import { Linking } from "react-native";
import * as Location from "expo-location";
import { LocationPermissionLabel, LocationPermissionStatus } from "../enums/locationPermission";

export interface LocationPermissionView {
  buttonLabel: string;
  isButtonDisabled: boolean;
  shouldOpenSettings: boolean;
  settingsHint: string;
}

function statusOf(permission: Location.LocationPermissionResponse): LocationPermissionStatus {
  if (permission.granted) {
    return LocationPermissionStatus.GRANTED;
  }
  if (permission.canAskAgain) {
    return LocationPermissionStatus.CAN_ASK;
  }
  return LocationPermissionStatus.NEEDS_SETTINGS;
}

export async function readLocationPermissionStatus(): Promise<LocationPermissionStatus> {
  try {
    return statusOf(await Location.getForegroundPermissionsAsync());
  } catch {
    return LocationPermissionStatus.CAN_ASK;
  }
}

export async function requestLocationPermission(): Promise<LocationPermissionStatus> {
  try {
    return statusOf(await Location.requestForegroundPermissionsAsync());
  } catch {
    return LocationPermissionStatus.CAN_ASK;
  }
}

export function openLocationSettings(): void {
  void Linking.openSettings();
}

export function locationPermissionViewOf(status: LocationPermissionStatus): LocationPermissionView {
  switch (status) {
    case LocationPermissionStatus.CHECKING:
    case LocationPermissionStatus.GRANTED:
      return {
        buttonLabel: LocationPermissionLabel.ALLOW, isButtonDisabled: true, shouldOpenSettings: false, settingsHint: ""
      };
    case LocationPermissionStatus.CAN_ASK:
      return {
        buttonLabel: LocationPermissionLabel.ALLOW, isButtonDisabled: false, shouldOpenSettings: false, settingsHint: ""
      };
    case LocationPermissionStatus.NEEDS_SETTINGS:
      return {
        buttonLabel: LocationPermissionLabel.OPEN_SETTINGS, isButtonDisabled: false, shouldOpenSettings: true,
        settingsHint: LocationPermissionLabel.SETTINGS_HINT
      };
    default: {
      const unhandled: never = status;
      return unhandled;
    }
  }
}
