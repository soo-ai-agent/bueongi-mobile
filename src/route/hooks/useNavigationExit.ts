import { useCallback } from "react";
import { BackHandler } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { showConfirm } from "../../common/lib/confirmDialog";
import { NavigationExitMessages } from "../../common/enums/messages";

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
