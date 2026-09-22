import { useCallback, useRef } from "react";
import { BackHandler, Platform } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { notify } from "../lib/notify";
import { AppExitMessages } from "../enums/messages";

/** 이 시간 안에 뒤로가기를 한 번 더 누르면 종료한다. */
const EXIT_WINDOW_MS: number = 2000;

/**
 * 스택 뿌리 화면(홈)용 — 뒤로가기 오터치로 앱이 바로 꺼지지 않게, 첫 누름엔 하단 토스트로
 * 알리고 2초 안에 한 번 더 누를 때만 종료한다. 하드웨어 뒤로가기는 Android 에만 있다.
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
