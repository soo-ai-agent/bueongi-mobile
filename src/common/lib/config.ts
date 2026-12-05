import Constants from "expo-constants";
import { Platform } from "react-native";

const BACKEND_PORT: number = 8119;

/** dev 는 번들을 내려준 hostUri 에서 파생(localhost 는 폰 자신을 가리킴), 프로덕션은 hostUri 가 없어 .env 값. */
function pickApiBaseUrl(): string {
  const hostUri: string | undefined = Constants.expoConfig?.hostUri;
  if (hostUri) {
    const host: string = hostUri.split(":")[0];
    return `http://${host}:${BACKEND_PORT}`;
  }
  const url: string | undefined = process.env.EXPO_PUBLIC_API_BASE_URL;
  if (!url) {
    throw new Error("EXPO_PUBLIC_API_BASE_URL 이 비어 있습니다. .env.example 을 복사해 .env 를 만드세요.");
  }
  return url;
}

export const API_BASE_URL: string = pickApiBaseUrl();
export const WEB_APP_URL: string = process.env.EXPO_PUBLIC_WEB_APP_URL ?? "";
export const KAKAO_JS_KEY: string = process.env.EXPO_PUBLIC_KAKAO_JS_KEY ?? "";
export const ADMOB_INTERSTITIAL_ID: string = Platform.OS === "ios"
  ? process.env.EXPO_PUBLIC_ADMOB_INTERSTITIAL_ID_IOS ?? ""
  : process.env.EXPO_PUBLIC_ADMOB_INTERSTITIAL_ID_ANDROID ?? "";
export const ADMOB_NATIVE_ID: string = process.env.EXPO_PUBLIC_ADMOB_NATIVE_ID ?? "";
export const ADMOB_BANNER_ID: string = Platform.OS === "ios"
  ? process.env.EXPO_PUBLIC_ADMOB_BANNER_ID_IOS ?? ""
  : process.env.EXPO_PUBLIC_ADMOB_BANNER_ID_ANDROID ?? "";
