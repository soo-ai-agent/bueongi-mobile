import { useEffect, useState } from "react";
import { AppState, type NativeEventSubscription } from "react-native";
import { hasLocationPermission } from "../../common/lib/userLocationManager";
import { LocationPermissionStatus } from "../enums/locationPermission";
import {
  openLocationSettings,
  readLocationPermissionStatus,
  requestLocationPermission,
} from "../services/locationPermission";

export interface LocationPermission {
  status: LocationPermissionStatus;
  requestPermission: () => Promise<void>;
  openSettings: () => void;
}

export function useLocationPermission(onDone: () => void): LocationPermission {
  const [status, setStatus] = useState<LocationPermissionStatus>(LocationPermissionStatus.CHECKING);

  useEffect(() => {
    void readLocationPermissionStatus().then(setStatus);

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
    await requestLocationPermission();
    onDone();
  };

  return { status, requestPermission, openSettings: openLocationSettings };
}
