import { Alert, Platform, ToastAndroid } from "react-native";
import { NotifyTitle } from "../enums/notify";

/** 알림 단일 창구 — 알림 UI(Alert/토스트)를 바꿀 때 이 파일만 고친다. */
export const notify = {
  info(message: string): void {
    Alert.alert(NotifyTitle.INFO, message);
  },

  locationError(message: string): void {
    Alert.alert(NotifyTitle.LOCATION_ERROR, message);
  },

  locationPermission(message: string): void {
    Alert.alert(NotifyTitle.LOCATION_PERMISSION, message);
  },

  sharePreparing(message: string): void {
    Alert.alert(NotifyTitle.SHARE_PREPARING, message);
  },

  shareFailed(message: string): void {
    Alert.alert(NotifyTitle.SHARE_FAILED, message);
  },

  callFailed(message: string): void {
    Alert.alert(NotifyTitle.CALL_FAILED, message);
  },

  mapLoadFailed(message: string): void {
    Alert.alert(NotifyTitle.MAP_LOAD_FAILED, message);
  },

  /** 하단 토스트 — 종료 직전 힌트처럼 흐름을 막으면 안 되는 안내용. 하드웨어 뒤로가기가 없는 iOS 에선 쓸 일이 없다. */
  bottomHint(message: string): void {
    if (Platform.OS === "android") {
      ToastAndroid.show(message, ToastAndroid.SHORT);
    }
  },
};
