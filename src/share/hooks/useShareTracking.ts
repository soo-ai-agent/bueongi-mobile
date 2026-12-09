import { useEffect } from "react";
import { AppState, type AppStateStatus, type NativeEventSubscription } from "react-native";
import { startBackgroundShare, stopBackgroundShare } from "../api/backgroundShareLocation";

/**
 * 공유 중 앱이 백그라운드로 가면 위치 전송을 켜고, 돌아오면 끕니다.
 *
 * @param isShareActive 공유가 활성인지
 */
export function useShareTracking(isShareActive: boolean): void {
  useEffect(() => {
    if (!isShareActive) {
      return;
    }

    let lastChange: Promise<void> = Promise.resolve();
    const startAfterLastChange = (): void => {
      lastChange = lastChange.then(async (): Promise<void> => {
        await startBackgroundShare();
      });
    };
    const stopAfterLastChange = (): void => {
      lastChange = lastChange.then(stopBackgroundShare);
    };
    const setBackgroundTracking = (state: AppStateStatus): void => {
      if (state === "background") {
        startAfterLastChange();
      } else if (state === "active") {
        stopAfterLastChange();
      }
    };

    const listener: NativeEventSubscription = AppState.addEventListener("change", setBackgroundTracking);
    return () => {
      listener.remove();
      stopAfterLastChange();
    };
  }, [isShareActive]);
}
