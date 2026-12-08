import { useCallback } from "react";
import { BackHandler } from "react-native";
import type { NativeEventSubscription } from "react-native";
import { useFocusEffect } from "@react-navigation/native";

export function useBackPress(onBackPress: () => void): void {
  useFocusEffect(
    useCallback(() => {
      const subscription: NativeEventSubscription = BackHandler.addEventListener("hardwareBackPress", () => {
        onBackPress();
        return true;
      });
      return () => subscription.remove();
    }, [onBackPress]),
  );
}
