import { Alert, Platform, ToastAndroid, type AlertButton } from "react-native";
import { NotifyTitle } from "../enums/notify";

export interface ConfirmOptions {
  title: string;
  body: string;
  confirmText: string;
  cancelText: string;
  isDestructive: boolean;
}

function toastOrAlertWhereNoToast(title: NotifyTitle, message: string): void {
  if (Platform.OS === "android") {
    ToastAndroid.show(message, ToastAndroid.LONG);
    return;
  }
  Alert.alert(title, message);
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
    toastOrAlertWhereNoToast(NotifyTitle.INFO, message);
  },

  locationError(message: string): void {
    toastOrAlertWhereNoToast(NotifyTitle.LOCATION_ERROR, message);
  },

  locationPermission(message: string): void {
    toastOrAlertWhereNoToast(NotifyTitle.LOCATION_PERMISSION, message);
  },

  sharePreparing(message: string): void {
    toastOrAlertWhereNoToast(NotifyTitle.SHARE_PREPARING, message);
  },

  shareFailed(message: string): void {
    Alert.alert(NotifyTitle.SHARE_FAILED, message);
  },

  callFailed(message: string): void {
    Alert.alert(NotifyTitle.CALL_FAILED, message);
  },

  mapLoadFailed(message: string): void {
    toastOrAlertWhereNoToast(NotifyTitle.MAP_LOAD_FAILED, message);
  },

  bottomHint(message: string): void {
    if (Platform.OS === "android") {
      ToastAndroid.show(message, ToastAndroid.SHORT);
    }
  },

  require(title: string, body: string, confirmText: string): Promise<void> {
    return new Promise((resolve: (value: void | PromiseLike<void>) => void) => {
      Alert.alert(title, body, [{ text: confirmText, onPress: () => resolve() }], { cancelable: false });
    });
  },

  confirm(options: ConfirmOptions): Promise<boolean> {
    let confirmStyle: AlertButton["style"] = "default";
    if (options.isDestructive) {
      confirmStyle = "destructive";
    }
    return new Promise((resolve: (value: boolean | PromiseLike<boolean>) => void) => {
      Alert.alert(options.title, options.body, [
        { text: options.cancelText, style: "cancel", onPress: () => resolve(false) },
        { text: options.confirmText, style: confirmStyle, onPress: () => resolve(true) },
      ], { cancelable: true, onDismiss: () => resolve(false) });
    });
  },
};
