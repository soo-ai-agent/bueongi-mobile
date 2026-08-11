import { Alert } from "react-native";

enum NotifyTitle {
  INFO = "알림",
  LOCATION_ERROR = "위치 오류",
  LOCATION_PERMISSION = "위치 권한 필요",
  SHARE_PREPARING = "공유 준비 중",
  SHARE_FAILED = "공유 실패",
}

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
};
