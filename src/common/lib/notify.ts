import { Alert, Platform, ToastAndroid, type AlertButton } from "react-native";
import { NotifyTitle } from "../enums/notify";

export interface ConfirmOptions {
  title: string;
  body: string;
  confirmText: string;
  cancelText: string;
  isDestructive: boolean;
}

function showToastOrAlert(title: NotifyTitle, message: string): void {
  if (Platform.OS === "android") {
    ToastAndroid.show(message, ToastAndroid.LONG);
    return;
  }
  Alert.alert(title, message);
}

function getConfirmButtonStyle(isDestructive: boolean): AlertButton["style"] {
  if (isDestructive) {
    return "destructive";
  }
  return "default";
}

export interface Notify {
  info(message: string): void;
  locationError(message: string): void;
  locationPermission(message: string): void;
  sharePreparing(message: string): void;
  shareFailed(message: string): void;
  callFailed(message: string): void;
  mapLoadFailed(message: string): void;
  bottomHint(message: string): void;
  require(title: string, body: string, confirmText: string): Promise<void>;
  confirm(options: ConfirmOptions): Promise<boolean>;
}

export const notify: Notify = {
  info(message: string): void {
    showToastOrAlert(NotifyTitle.INFO, message);
  },

  locationError(message: string): void {
    showToastOrAlert(NotifyTitle.LOCATION_ERROR, message);
  },

  locationPermission(message: string): void {
    showToastOrAlert(NotifyTitle.LOCATION_PERMISSION, message);
  },

  sharePreparing(message: string): void {
    showToastOrAlert(NotifyTitle.SHARE_PREPARING, message);
  },

  shareFailed(message: string): void {
    Alert.alert(NotifyTitle.SHARE_FAILED, message);
  },

  callFailed(message: string): void {
    Alert.alert(NotifyTitle.CALL_FAILED, message);
  },

  mapLoadFailed(message: string): void {
    showToastOrAlert(NotifyTitle.MAP_LOAD_FAILED, message);
  },

  bottomHint(message: string): void {
    if (Platform.OS === "android") {
      ToastAndroid.show(message, ToastAndroid.SHORT);
    }
  },

  require(title: string, body: string, confirmText: string): Promise<void> {
    return new Promise((resolve: (value: void | PromiseLike<void>) => void) => {
      const confirmButton: AlertButton = { text: confirmText, onPress: () => resolve() };
      Alert.alert(title, body, [confirmButton], { cancelable: false });
    });
  },

  confirm(options: ConfirmOptions): Promise<boolean> {
    const confirmStyle: AlertButton["style"] = getConfirmButtonStyle(options.isDestructive);
    return new Promise((resolve: (value: boolean | PromiseLike<boolean>) => void) => {
      const cancelButton: AlertButton = {
        text: options.cancelText,
        style: "cancel",
        onPress: () => resolve(false),
      };
      const confirmButton: AlertButton = {
        text: options.confirmText,
        style: confirmStyle,
        onPress: () => resolve(true),
      };
      Alert.alert(options.title, options.body, [cancelButton, confirmButton], {
        cancelable: true,
        onDismiss: () => resolve(false),
      });
    });
  },
};
