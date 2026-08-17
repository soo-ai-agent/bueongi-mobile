import { useCallback } from "react";
import { Alert, BackHandler } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { NavigationExitMessages } from "../../common/enums/messages";

/**
 * 길안내 이탈 확인 — 화면 뒤로가기 버튼과 Android 하드웨어 뒤로가기 모두 바로 나가지 않고
 * 종료 확인을 거친다(오터치로 안내가 끊기는 것 방지). 종료를 고르면 exit 로 나간다.
 */
export function useNavigationExit(exit: () => void): { confirmExit: () => void } {
  const confirmExit = useCallback((): void => {
    Alert.alert(NavigationExitMessages.TITLE, NavigationExitMessages.BODY, [
      { text: NavigationExitMessages.STAY, style: "cancel" },
      { text: NavigationExitMessages.LEAVE, style: "destructive", onPress: exit },
    ]);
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
