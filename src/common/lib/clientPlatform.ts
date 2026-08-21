import * as Device from "expo-device";
import { Platform } from "react-native";

/**
 * 서버 로그에서 무엇이 접속했는지 읽히게 하는 표시 — `android-app` · `android-app-emulator` 처럼 나간다.
 * User-Agent 는 RN 에서 기기 기본값이라 앱인지 브라우저인지 구분이 안 돼, 앱이 직접 밝힌다.
 */
export function clientPlatform(): string {
  // Device.isDevice 는 실기기에서만 true — 에뮬레이터·시뮬레이터에서 false 다.
  if (Device.isDevice) {
    return `${Platform.OS}-app`;
  }
  return `${Platform.OS}-app-emulator`;
}
