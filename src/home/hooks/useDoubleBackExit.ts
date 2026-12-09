import type { EffectCallback } from "react";
import { useCallback, useRef, type RefObject } from "react";
import { BackHandler, Platform, type NativeEventSubscription } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { notify } from "../../common/lib/notify";
import { AppExitMessages } from "../enums/appExit";

const EXIT_WINDOW_MILLISECONDS: number = 2_000;

/**
 * 안드로이드에서 뒤로가기를 2초 안에 두 번 눌러야 앱이 종료되게 합니다.
 */
export function useDoubleBackExit(): void {
  const lastPressAtRef: RefObject<number> = useRef<number>(0);

  const focusEffect: EffectCallback = useCallback(() => {
    if (Platform.OS !== "android") {
      return;
    }

    /**
     * 공식문서: true 를 돌려주면 뒤로가기를 막고, false 를 돌려주면 기본 동작(홈에서는 앱 종료)에 맡깁니다
     * https://reactnavigation.org/docs/custom-android-back-button-handling/
     */
    const listener: NativeEventSubscription = BackHandler.addEventListener("hardwareBackPress", () => {
      const now: number = Date.now();
      const isPressedAgainInTime: boolean = now - lastPressAtRef.current < EXIT_WINDOW_MILLISECONDS;
      if (isPressedAgainInTime) {
        return false;
      }

      lastPressAtRef.current = now;
      notify.bottomHint(AppExitMessages.BACK_AGAIN_TO_EXIT);
      return true;
    });

    return () => listener.remove();
  }, []);
  useFocusEffect(focusEffect);
}
