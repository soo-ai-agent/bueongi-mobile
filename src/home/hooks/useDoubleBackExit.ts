import { useCallback, useRef } from "react";
import { BackHandler, Platform } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { notify } from "../../common/lib/notify";
import { AppExitMessages } from "../enums/appExit";

const EXIT_WINDOW_MS: number = 2000;

/**
 * 홈(스택 뿌리)에서 Android 뒤로가기를 두 번 눌러야 앱이 종료되게 한다.
 * 첫 번째 누름은 종료 안내만 띄우고 막고, 2초 안에 다시 누르면 기본 동작(앱 종료)에 맡긴다.
 * — React Navigation 공식 권장 패턴.
 *
 * @see https://reactnavigation.org/docs/custom-android-back-button-handling/
 */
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
