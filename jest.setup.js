// Jest 는 Expo 와 달리 .env 를 자동으로 읽지 않아 테스트용 값을 직접 넣는다.
process.env.EXPO_PUBLIC_API_BASE_URL = "http://test.local:8119";
process.env.EXPO_PUBLIC_KAKAO_JS_KEY = "test-kakao-key";

// AsyncStorage 는 네이티브 모듈이라 테스트에서는 공식 목(메모리 저장)으로 대체한다.
jest.mock("@react-native-async-storage/async-storage", () =>
  require("@react-native-async-storage/async-storage/jest/async-storage-mock"),
);
