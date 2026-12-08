import { useCallback, useEffect, useRef } from "react";
import type { RefObject } from "react";
import { BackHandler } from "react-native";
import type { NativeEventSubscription } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { preloadInterstitial, showInterstitial } from "../lib/interstitial";
import type { EndOnce } from "./useEndOnce";

export interface NavigationExit {
  exit: () => void;
}

export function useNavigationExit(endOnce: EndOnce, goHome: () => void, askExit: () => void): NavigationExit {
  const goHomeRef: RefObject<() => void> = useRef<() => void>(goHome);

  useEffect(() => {
    goHomeRef.current = goHome;
  }, [goHome]);

  useEffect(() => {
    preloadInterstitial();
  }, []);

  const exit: () => void = useCallback((): void => {
    endOnce(() => {
      showInterstitial();
      goHomeRef.current();
    });
  }, [endOnce]);

  useFocusEffect(
    useCallback(() => {
      const subscription: NativeEventSubscription = BackHandler.addEventListener("hardwareBackPress", () => {
        askExit();
        return true;
      });
      return () => subscription.remove();
    }, [askExit]),
  );

  return { exit };
}
