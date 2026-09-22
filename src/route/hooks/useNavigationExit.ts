import { useCallback } from "react";
import { BackHandler } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { showConfirm } from "../../common/lib/confirmDialog";
import { NavigationExitMessages } from "../../common/enums/messages";

/**
 * 길안내 이탈 확인 — 화면 뒤로가기 버튼과 Android 하드웨어 뒤로가기 모두 바로 나가지 않고
 * 종료 확인(앱 디자인 팝업)을 거친다(오터치로 안내가 끊기는 것 방지). 종료를 고르면 exit 로 나간다.
 */
export function useNavigationExit(exit: () => void): { confirmExit: () => void } {
  const confirmExit = useCallback((): void => {
    void showConfirm({
      icon: "🚪",
      title: NavigationExitMessages.TITLE,
      body: NavigationExitMessages.BODY,
      confirmText: NavigationExitMessages.LEAVE,
      cancelText: NavigationExitMessages.STAY,
      destructive: true,
    }).then((confirmed) => {
      if (confirmed) {
        exit();
      }
    });
  }, [exit]);

  useFocusEffect(
    useCallback(() => {
      const subscription = BackHandler.addEventListener("hardwareBackPress", () => {
        confirmExit();
        return true;
      });
      return () => subscription.remove();
    }, [confirmExit]),
  );

  return { confirmExit };
}
