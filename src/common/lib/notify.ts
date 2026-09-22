import { Alert, Platform, ToastAndroid } from "react-native";
import { NotifyTitle } from "../enums/notify";

/** iOS 는 토스트가 없어 Alert. */
function brief(title: NotifyTitle, message: string): void {
  if (Platform.OS === "android") {
    ToastAndroid.show(message, ToastAndroid.LONG);
    return;
  }
  Alert.alert(title, message);
}

export const notify = {
  info(message: string): void {
    brief(NotifyTitle.INFO, message);
  },

  locationError(message: string): void {
    brief(NotifyTitle.LOCATION_ERROR, message);
  },

  locationPermission(message: string): void {
    brief(NotifyTitle.LOCATION_PERMISSION, message);
  },

  sharePreparing(message: string): void {
    brief(NotifyTitle.SHARE_PREPARING, message);
  },

  shareFailed(message: string): void {
    Alert.alert(NotifyTitle.SHARE_FAILED, message);
  },

  callFailed(message: string): void {
    Alert.alert(NotifyTitle.CALL_FAILED, message);
  },

  mapLoadFailed(message: string): void {
    brief(NotifyTitle.MAP_LOAD_FAILED, message);
  },

  bottomHint(message: string): void {
    if (Platform.OS === "android") {
      ToastAndroid.show(message, ToastAndroid.SHORT);
    }
  },
};
