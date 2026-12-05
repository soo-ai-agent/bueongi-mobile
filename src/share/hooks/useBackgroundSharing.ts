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
    let lastTransition: Promise<void> = Promise.resolve();
    const startAfterLastTransition = (): void => {
      lastTransition = lastTransition.then(async (): Promise<void> => {
        await startBackgroundShareLocation();
      });
    };
    const stopAfterLastTransition = (): void => {
      lastTransition = lastTransition.then(stopBackgroundShareLocation);
    };
    const syncBackgroundTracking = (state: AppStateStatus): void => {
      if (state === "background") {
        startAfterLastTransition();
      } else if (state === "active") {
        stopAfterLastTransition();
      }
    };
    const subscription: NativeEventSubscription = AppState.addEventListener("change", syncBackgroundTracking);
    return () => {
      subscription.remove();
      stopAfterLastTransition();
    };
  }, [isShareActive]);

  return { confirmBackgroundSharing };
}
