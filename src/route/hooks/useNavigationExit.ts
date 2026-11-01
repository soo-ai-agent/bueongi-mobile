import { useCallback } from "react";
import { BackHandler } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { notify } from "../../common/lib/notify";
import { NavigationExitMessages } from "../enums/navigation";

export function useNavigationExit(exit: () => void): { confirmExit: () => void } {
  const confirmExit = useCallback((): void => {
    void notify.confirm({
      title: NavigationExitMessages.TITLE,
      body: NavigationExitMessages.BODY,
      confirmText: NavigationExitMessages.LEAVE,
      cancelText: NavigationExitMessages.STAY,
      isDestructive: true,
    }).then((isConfirmed) => {
      if (isConfirmed) {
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
