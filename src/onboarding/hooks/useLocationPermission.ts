import { useEffect, useState } from "react";
import { AppState, Linking, type NativeEventSubscription } from "react-native";
import * as Location from "expo-location";
import { hasLocationPermission } from "../../common/lib/userLocationManager";
import { LocationPermissionStatus } from "../enums/locationPermission";

export interface LocationPermission {
  status: LocationPermissionStatus;
  requestPermission: () => Promise<void>;
  openSettings: () => void;
}

export function useLocationPermission(onDone: () => void): LocationPermission {
  const [status, setStatus] = useState<LocationPermissionStatus>(LocationPermissionStatus.CHECKING);

  useEffect(() => {
    void Location.getForegroundPermissionsAsync().then(
      (permission) => {
        setStatus(permission.canAskAgain ? LocationPermissionStatus.CAN_ASK : LocationPermissionStatus.NEEDS_SETTINGS);
      },
      () => setStatus(LocationPermissionStatus.CAN_ASK),
    );

    const subscription: NativeEventSubscription = AppState.addEventListener("change", (state) => {
      if (state === "active") {
        void hasLocationPermission().then((isGranted) => {
          if (isGranted) {
            onDone();
          }
        });
      }
    });
    return () => subscription.remove();
  }, [onDone]);

  const requestPermission = async (): Promise<void> => {
    try {
      await Location.requestForegroundPermissionsAsync();
    } catch {
      onDone();
      return;
    }
    onDone();
  };

  const openSettings = (): void => {
    void Linking.openSettings();
  };

  return { status, requestPermission, openSettings };
}
