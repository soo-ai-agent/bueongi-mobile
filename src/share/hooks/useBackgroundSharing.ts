import { useCallback, useEffect, useRef } from "react";
import { AppState, type AppStateStatus, type NativeEventSubscription } from "react-native";
import { startBackgroundShareLocation, stopBackgroundShareLocation } from "../api/backgroundShareLocation";
import { ensureBackgroundShareLocationPermission } from "../services/backgroundShareDisclosure";

export interface BackgroundSharing {
  confirmBackgroundSharing: () => Promise<void>;
}

/** 백그라운드 위치 공유 하나만 책임진다 — 권한 1회 확인과 앱 전환 시 추적 전환. */
export function useBackgroundSharing(isShareActive: boolean): BackgroundSharing {
  const hasAskedBackgroundRef = useRef(false);

  const confirmBackgroundSharing = useCallback(async (): Promise<void> => {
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
    const subscription: NativeEventSubscription = AppState.addEventListener(
      "change",
      syncBackgroundTracking,
    );
    return () => {
      subscription.remove();
      void stopBackgroundShareLocation();
    };
  }, [isShareActive]);

  return { confirmBackgroundSharing };
}
