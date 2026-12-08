import { useEffect } from "react";
import { AppState, type AppStateStatus, type NativeEventSubscription } from "react-native";
import { startBackgroundShareLocation, stopBackgroundShareLocation } from "../api/backgroundShareLocation";

/**
 * 공유 중 앱이 백그라운드로 가면 위치 전송을 켜고, 돌아오면 끕니다.
 *
 * @param isShareActive 공유가 활성인지
 */
export function useBackgroundShareTracking(isShareActive: boolean): void {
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
}
