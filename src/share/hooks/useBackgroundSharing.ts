import { useCallback, useEffect, useRef, useState } from "react";
import type { RefObject } from "react";
import { AppState, type AppStateStatus, type NativeEventSubscription } from "react-native";
import { notify } from "../../common/lib/notify";
import {
  requestBackgroundShareLocationPermission, startBackgroundShareLocation, stopBackgroundShareLocation
} from "../api/backgroundShareLocation";
import { ShareDisclosureResultMessages } from "../enums/share";
import { isBackgroundShareGranted } from "../services/backgroundShareDisclosure";

export interface BackgroundSharing {
  isDisclosureOpen: boolean;
  askBackgroundSharing: () => Promise<void>;
  acceptBackgroundSharing: () => void;
  declineBackgroundSharing: () => void;
}

export function useBackgroundSharing(isShareActive: boolean): BackgroundSharing {
  const [isDisclosureOpen, setIsDisclosureOpen] = useState<boolean>(false);
  const hasAskedBackgroundRef: RefObject<boolean> = useRef<boolean>(false);

  const askBackgroundSharing: () => Promise<void> = useCallback(async (): Promise<void> => {
    if (hasAskedBackgroundRef.current) {
      return;
    }
    hasAskedBackgroundRef.current = true;
    const isAlreadyGranted: boolean = await isBackgroundShareGranted();
    setIsDisclosureOpen(!isAlreadyGranted);
  }, []);

  const acceptBackgroundSharing: () => void = useCallback((): void => {
    setIsDisclosureOpen(false);
    void requestBackgroundShareLocationPermission();
  }, []);

  const declineBackgroundSharing: () => void = useCallback((): void => {
    setIsDisclosureOpen(false);
    notify.info(ShareDisclosureResultMessages.FOREGROUND_ONLY);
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

  return { isDisclosureOpen, askBackgroundSharing, acceptBackgroundSharing, declineBackgroundSharing };
}
