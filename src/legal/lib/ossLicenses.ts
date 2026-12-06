// TODO: 의존성이 바뀌면 node_modules 메타데이터에서 이 목록을 다시 생성한다.
export interface OssLicense {
  name: string;
  version: string;
  license: string;
}

export const OSS_LICENSES: OssLicense[] = [
  { name: "@expo-google-fonts/gowun-dodum", version: "0.4.1", license: "MIT AND OFL-1.1" },
  { name: "@expo-google-fonts/jua", version: "0.4.1", license: "MIT AND OFL-1.1" },
  { name: "@expo/vector-icons", version: "15.1.1", license: "MIT" },
  { name: "@react-native-async-storage/async-storage", version: "2.2.0", license: "MIT" },
  { name: "@tanstack/react-query", version: "5.103.2", license: "MIT" },
  { name: "@react-navigation/native", version: "7.4.1", license: "MIT" },
  { name: "@react-navigation/native-stack", version: "7.18.6", license: "MIT" },
  { name: "axios", version: "1.19.0", license: "MIT" },
  { name: "expo", version: "54.0.36", license: "MIT" },
  { name: "expo-asset", version: "12.0.13", license: "MIT" },
  { name: "expo-constants", version: "18.0.13", license: "MIT" },
  { name: "expo-dev-client", version: "6.0.21", license: "MIT" },
  { name: "expo-device", version: "8.0.10", license: "MIT" },
  { name: "expo-font", version: "14.0.12", license: "MIT" },
  { name: "expo-keep-awake", version: "15.0.8", license: "MIT" },
  { name: "expo-location", version: "19.0.8", license: "MIT" },
  { name: "expo-splash-screen", version: "31.0.13", license: "MIT" },
  { name: "expo-status-bar", version: "3.0.9", license: "MIT" },
  { name: "expo-task-manager", version: "14.0.9", license: "MIT" },
  { name: "react", version: "19.1.0", license: "MIT" },
  { name: "react-native", version: "0.81.5", license: "MIT" },
  { name: "react-native-google-mobile-ads", version: "16.0.3", license: "Apache-2.0" },
  { name: "react-native-safe-area-context", version: "5.6.2", license: "MIT" },
  { name: "react-native-screens", version: "4.16.0", license: "MIT" },
  { name: "react-native-webview", version: "13.15.0", license: "MIT" }
];
