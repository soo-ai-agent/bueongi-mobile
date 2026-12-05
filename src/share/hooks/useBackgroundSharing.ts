import { useCallback, useEffect, useRef } from "react";
import { AppState, type AppStateStatus } from "react-native";
import { startBackgroundShareLocation, stopBackgroundShareLocation } from "../api/backgroundShareLocation";
import { ensureBackgroundShareLocationPermission } from "../services/backgroundShareDisclosure";

export function useBackgroundSharing(isShareActive: boolean) {
  const hasAskedBackgroundRef = useRef(false);

  const confirmBackgroundSharing = useCallback(async () => {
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
    const syncBackgroundTracking = (state: AppStateStatus) => {
      if (state === "active") {
        void stopBackgroundShareLocation();
      } else {
        void startBackgroundShareLocation();
      }
    };
    const subscription = AppState.addEventListener("change", syncBackgroundTracking);
    return () => {
      subscription.remove();
      void stopBackgroundShareLocation();
    };
  }, [isShareActive]);

  return { confirmBackgroundSharing };
}
