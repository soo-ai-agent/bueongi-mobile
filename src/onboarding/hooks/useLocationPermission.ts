import { useEffect, useRef, useState, type RefObject } from "react";
import { AppState, type AppStateStatus, type NativeEventSubscription } from "react-native";
import { LocationPermissionStatus } from "../enums/locationPermission";
import {
  locationPermissionViewOf, openLocationSettings, readLocationPermissionStatus, requestLocationPermission
} from "../services/locationPermission";
import type { LocationPermissionView } from "../services/locationPermission";

export interface LocationPermission {
  status: LocationPermissionStatus;
  buttonLabel: string;
  isButtonDisabled: boolean;
  settingsHint: string;
  pressButton: () => Promise<void>;
}

/**
 * 위치 권한 상태를 읽고, 버튼을 누르면 권한을 요청하거나 설정을 엽니다.
 *
 * @param onDone 권한을 받으면 부를 함수
 * @returns 권한 상태, 버튼 문구와 누름 핸들러
 */
export function useLocationPermission(onDone: () => void): LocationPermission {
  const [status, setStatus] = useState<LocationPermissionStatus>(LocationPermissionStatus.CHECKING);
  const isMountedRef: RefObject<boolean> = useRef<boolean>(true);
  const isRequestingRef: RefObject<boolean> = useRef<boolean>(false);

  useEffect(() => {
    isMountedRef.current = true;
    const refreshStatus = async (): Promise<void> => {
      const next: LocationPermissionStatus = await readLocationPermissionStatus();
      if (!isMountedRef.current) {
        return;
      }
      if (next === LocationPermissionStatus.GRANTED) {
        onDone();
        return;
      }
      setStatus(next);
    };
    void refreshStatus();

    const subscription: NativeEventSubscription = AppState.addEventListener("change", (state: AppStateStatus) => {
      if (state === "active") {
        void refreshStatus();
      }
    });
    return () => {
      isMountedRef.current = false;
      subscription.remove();
    };
  }, [onDone]);

  const requestPermission = async (): Promise<void> => {
    if (isRequestingRef.current) {
      return;
    }
    isRequestingRef.current = true;
    const next: LocationPermissionStatus = await requestLocationPermission();
    isRequestingRef.current = false;
    if (!isMountedRef.current) {
      return;
    }
    if (next === LocationPermissionStatus.NEEDS_SETTINGS) {
      setStatus(next);
      return;
    }
    onDone();
  };

  const { buttonLabel, isButtonDisabled, shouldOpenSettings, settingsHint }: LocationPermissionView =
    locationPermissionViewOf(status);

  const pressButton = async (): Promise<void> => {
    if (shouldOpenSettings) {
      openLocationSettings();
      return;
    }
    await requestPermission();
  };

  return { status, buttonLabel, isButtonDisabled, settingsHint, pressButton };
}
