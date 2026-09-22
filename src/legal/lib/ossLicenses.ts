/**
 * 오픈소스 라이선스 목록 — `python3` 로 package.json dependencies 의 node_modules 메타데이터에서
 * 생성한 정적 데이터(2026-08-17). 의존성이 바뀌면 같은 방식으로 재생성한다.
 * 플레이스토어 정책·각 라이선스(MIT/Apache-2.0 등)의 고지 의무를 앱 안에서 이행하는 화면의 원천.
 */
export interface OssLicense {
  name: string;
  version: string;
  license: string;
}

export const OSS_LICENSES: OssLicense[] = [
  { name: "axios", version: "^1.19.0", license: "MIT" },
  { name: "@react-native-async-storage/async-storage", version: "2.2.0", license: "MIT" },
  { name: "@react-navigation/native", version: "^7.0.14", license: "MIT" },
  { name: "@react-navigation/native-stack", version: "^7.2.0", license: "MIT" },
  { name: "expo", version: "^54.0.36", license: "MIT" },
  { name: "expo-asset", version: "~12.0.13", license: "MIT" },
  { name: "expo-constants", version: "~18.0.13", license: "MIT" },
  { name: "expo-font", version: "14.0.12", license: "MIT" },
  { name: "@expo-google-fonts/jua", version: "0.4.1", license: "MIT AND OFL-1.1" },
  { name: "@expo-google-fonts/gowun-dodum", version: "0.4.1", license: "MIT AND OFL-1.1" },
  { name: "expo-dev-client", version: "~6.0.21", license: "MIT" },
  { name: "expo-keep-awake", version: "~15.0.8", license: "MIT" },
  { name: "expo-location", version: "~19.0.8", license: "MIT" },
  { name: "expo-splash-screen", version: "~31.0.13", license: "MIT" },
  { name: "expo-status-bar", version: "~3.0.9", license: "MIT" },
  { name: "expo-task-manager", version: "~14.0.9", license: "MIT" },
  { name: "react", version: "19.1.0", license: "MIT" },
  { name: "react-native", version: "0.81.5", license: "MIT" },
  { name: "react-native-google-mobile-ads", version: "^16.0.3", license: "Apache-2.0" },
  { name: "react-native-safe-area-context", version: "~5.6.0", license: "MIT" },
  { name: "react-native-screens", version: "~4.16.0", license: "MIT" },
  { name: "react-native-webview", version: "13.15.0", license: "MIT" }
];
