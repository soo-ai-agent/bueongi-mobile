import Constants from "expo-constants";
import { Platform } from "react-native";

/**
 * 서버 로그에서 무엇이 접속했는지 읽히게 하는 표시 — `android-app` · `ios-app-emulator` 처럼 나간다.
 * User-Agent 는 RN 에서 기기 기본값이라 앱인지 브라우저인지 구분이 안 돼, 앱이 직접 밝힌다.
 */
function deviceSuffix(): string {
  // 실기기에서만 채워지는 값이라, 없으면 에뮬레이터·시뮬레이터로 본다.
  if (Constants.isDevice === true) {
    return "";
  }
  return "-emulator";
}

export function clientPlatform(): string {
  return `${Platform.OS}-app${deviceSuffix()}`;
}
