import { Alert } from "react-native";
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
};
