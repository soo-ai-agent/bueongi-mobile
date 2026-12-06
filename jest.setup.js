// Jest 는 Expo 와 달리 .env 를 자동으로 읽지 않아 테스트용 값을 직접 넣는다.
process.env.EXPO_PUBLIC_API_BASE_URL = "http://test.local:8119";
process.env.EXPO_PUBLIC_KAKAO_JS_KEY = "test-kakao-key";

// AsyncStorage 는 네이티브 모듈이라 테스트에서는 공식 목(메모리 저장)으로 대체한다.
jest.mock("@react-native-async-storage/async-storage", () =>
  require("@react-native-async-storage/async-storage/jest/async-storage-mock"),
);

// 추적 권한은 네이티브 모듈이라 테스트에서는 아직 묻지 않은 상태로 대체한다.
jest.mock("expo-tracking-transparency", () => ({
  PermissionStatus: { UNDETERMINED: "undetermined", GRANTED: "granted", DENIED: "denied" },
  getTrackingPermissionsAsync: () => Promise.resolve({ status: "undetermined" }),
  requestTrackingPermissionsAsync: () => Promise.resolve({ status: "denied" }),
}));

jest.mock("expo-clipboard", () => ({ setStringAsync: jest.fn(() => Promise.resolve(true)) }));

// Ionicons 는 글꼴을 비동기로 불러온 뒤 상태를 바꾸므로, 테스트에서는 글리프 표만 남긴 빈 컴포넌트로 대체한다.
jest.mock("@expo/vector-icons/Ionicons", () => {
  const actual = jest.requireActual("@expo/vector-icons/Ionicons");
  return { __esModule: true, default: Object.assign(() => null, { glyphMap: actual.default.glyphMap }) };
});
jest.mock("@expo/vector-icons/MaterialCommunityIcons", () => {
  const actual = jest.requireActual("@expo/vector-icons/MaterialCommunityIcons");
  return { __esModule: true, default: Object.assign(() => null, { glyphMap: actual.default.glyphMap }) };
});
