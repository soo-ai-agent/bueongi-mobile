import type { EffectCallback } from "react";
import { useCallback } from "react";
import { BackHandler } from "react-native";
import type { NativeEventSubscription } from "react-native";
import { useFocusEffect } from "@react-navigation/native";

/**
 * 화면이 보이는 동안 안드로이드 뒤로가기를 가로챕니다.
 *
 * @param onBackPress 뒤로가기를 누르면 부를 함수
 */
export function useBackPress(onBackPress: () => void): void {
  const focusEffect: EffectCallback = useCallback(() => {
    const subscription: NativeEventSubscription = BackHandler.addEventListener("hardwareBackPress", () => {
      onBackPress();
      return true;
    });
    return () => subscription.remove();
  }, [onBackPress]);
  useFocusEffect(focusEffect);
}
