import { useCallback, useEffect, useRef } from "react";
import type { RefObject } from "react";
import { BackHandler } from "react-native";
import type { NativeEventSubscription } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { notify } from "../../common/lib/notify";
import { preloadInterstitial, showInterstitial } from "../lib/interstitial";
import type { EndOnce } from "./useEndOnce";
import { NavigationExitMessages } from "../enums/navigation";

export interface NavigationExit {
  confirmExit: () => void;
}

export function useNavigationExit(endOnce: EndOnce, goHome: () => void): NavigationExit {
  const goHomeRef: RefObject<() => void> = useRef<() => void>(goHome);
  goHomeRef.current = goHome;

  useEffect(() => {
    preloadInterstitial();
  }, []);

  const confirmExit: () => void = useCallback((): void => {
    void notify.confirm({
      title: NavigationExitMessages.TITLE,
      body: NavigationExitMessages.BODY,
      confirmText: NavigationExitMessages.LEAVE,
      cancelText: NavigationExitMessages.STAY,
      isDestructive: true,
    }).then((isConfirmed) => {
      if (isConfirmed) {
        endOnce(() => {
          showInterstitial();
          goHomeRef.current();
        });
      }
    });
  }, [endOnce]);

  useFocusEffect(
    useCallback(() => {
      const subscription: NativeEventSubscription = BackHandler.addEventListener("hardwareBackPress", () => {
        confirmExit();
        return true;
      });
      return () => subscription.remove();
    }, [confirmExit]),
  );

  return { confirmExit };
}
