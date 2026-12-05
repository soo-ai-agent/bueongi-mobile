import { useCallback, useEffect, useRef } from "react";
import type { RefObject } from "react";
import { AppState, type AppStateStatus, type NativeEventSubscription } from "react-native";
import { startBackgroundShareLocation, stopBackgroundShareLocation } from "../api/backgroundShareLocation";
import { ensureBackgroundShareLocationPermission } from "../services/backgroundShareDisclosure";

export interface BackgroundSharing {
  confirmBackgroundSharing: () => Promise<void>;
}

export function useBackgroundSharing(isShareActive: boolean): BackgroundSharing {
  const hasAskedBackgroundRef: RefObject<boolean> = useRef<boolean>(false);

  const confirmBackgroundSharing: () => Promise<void> = useCallback(async (): Promise<void> => {
    if (hasAskedBackgroundRef.current) {
      return;
    }
    hasAskedBackgroundRef.current = true;
    await ensureBackgroundShareLocationPermission();
  }, []);

  useEffect(() => {
    if (!isShareActive) {
      return;
    }
    const syncBackgroundTracking = (state: AppStateStatus): void => {
      if (state === "active") {
        void stopBackgroundShareLocation();
      } else {
        void startBackgroundShareLocation();
      }
    };
    const subscription: NativeEventSubscription = AppState.addEventListener("change", syncBackgroundTracking);
    return () => {
      subscription.remove();
      void stopBackgroundShareLocation();
    };
  }, [isShareActive]);

  return { confirmBackgroundSharing };
}
