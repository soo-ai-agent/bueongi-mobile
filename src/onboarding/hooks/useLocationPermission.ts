import { useState } from "react";
import * as Location from "expo-location";
import { PermissionStatus } from "../enums/onboarding";

export interface LocationPermission {
  permissionStatus: PermissionStatus;
  isPermissionAnswered: boolean;
  requestPermission: () => Promise<void>;
}

export function useLocationPermission(): LocationPermission {
  const [permissionStatus, setPermissionStatus] = useState<PermissionStatus>(PermissionStatus.IDLE);

  const isPermissionAnswered: boolean =
    permissionStatus === PermissionStatus.GRANTED || permissionStatus === PermissionStatus.DENIED;

  const requestPermission = async (): Promise<void> => {
    setPermissionStatus(PermissionStatus.REQUESTING);
    try {
      const result: Location.LocationPermissionResponse =
        await Location.requestForegroundPermissionsAsync();
      if (result.status === Location.PermissionStatus.GRANTED) {
        setPermissionStatus(PermissionStatus.GRANTED);
      } else {
        setPermissionStatus(PermissionStatus.DENIED);
      }
    } catch {
      setPermissionStatus(PermissionStatus.DENIED);
    }
  };

  return { permissionStatus, isPermissionAnswered, requestPermission };
}
