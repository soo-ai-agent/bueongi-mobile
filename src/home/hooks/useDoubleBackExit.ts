import { useCallback, useRef } from "react";
import { BackHandler, Platform } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { notify } from "../../common/lib/notify";
import { AppExitMessages } from "../enums/appExit";

const EXIT_WINDOW_MS: number = 2000;

export function useDoubleBackExit(): void {
  const lastPressAtRef = useRef(0);
  useFocusEffect(
    useCallback(() => {
      if (Platform.OS !== "android") {
        return;
      }
      const subscription = BackHandler.addEventListener("hardwareBackPress", () => {
        const now: number = Date.now();
        if (now - lastPressAtRef.current < EXIT_WINDOW_MS) {
          return false; // 기본 동작에 맡긴다 = 앱 종료
        }
        lastPressAtRef.current = now;
        notify.bottomHint(AppExitMessages.BACK_AGAIN_TO_EXIT);
        return true;
      });
      return () => subscription.remove();
    }, []),
  );
}
