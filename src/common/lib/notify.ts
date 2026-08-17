import { Alert, Platform, ToastAndroid } from "react-native";
import { NotifyTitle } from "../enums/notify";

/** 잠깐 떠서 사라지는 안내(Android 토스트) — 흐름을 막지 않는 정보성 실패·안내용. iOS 는 토스트가 없어 Alert. */
function brief(title: NotifyTitle, message: string): void {
  if (Platform.OS === "android") {
    ToastAndroid.show(message, ToastAndroid.LONG);
    return;
  }
  Alert.alert(title, message);
}

/** 알림 단일 창구 — 알림 UI(Alert/토스트)를 바꿀 때 이 파일만 고친다.
 * 정보성(위치·지도·일반 안내)은 토스트, 놓치면 위험한 것(공유 실패·전화 실패)만 Alert. */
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

  /** 하단 토스트 — 종료 직전 힌트처럼 흐름을 막으면 안 되는 안내용. 하드웨어 뒤로가기가 없는 iOS 에선 쓸 일이 없다. */
  bottomHint(message: string): void {
    if (Platform.OS === "android") {
      ToastAndroid.show(message, ToastAndroid.SHORT);
    }
  },
};
