import Constants from "expo-constants";
import { Platform } from "react-native";

const BACKEND_PORT: number = 8119;

function pickApiBaseUrl(): string {
  const developmentBundleHostUri: string = Constants.expoConfig?.hostUri ?? "";
  if (developmentBundleHostUri !== "") {
    const host: string = developmentBundleHostUri.split(":")[0];
    return `http://${host}:${BACKEND_PORT}`;
  }

  const url: string = process.env.EXPO_PUBLIC_API_BASE_URL ?? "";
  if (url === "") {
    throw new Error("EXPO_PUBLIC_API_BASE_URL 이 비어 있습니다. .env.example 을 복사해 .env 를 만드세요.");
  }
  return url;
}

function pickByPlatform(iosValue: string, androidValue: string): string {
  if (Platform.OS === "ios") {
    return iosValue;
  }
  return androidValue;
}

export const API_BASE_URL: string = pickApiBaseUrl();
export const WEB_APP_URL: string = process.env.EXPO_PUBLIC_WEB_APP_URL ?? "";
export const KAKAO_JS_KEY: string = process.env.EXPO_PUBLIC_KAKAO_JS_KEY ?? "";
export const ADMOB_FULL_AD_ID: string = pickByPlatform(
  process.env.EXPO_PUBLIC_ADMOB_INTERSTITIAL_ID_IOS ?? "",
  process.env.EXPO_PUBLIC_ADMOB_INTERSTITIAL_ID_ANDROID ?? "",
);
export const ADMOB_NATIVE_ID: string = pickByPlatform(
  process.env.EXPO_PUBLIC_ADMOB_NATIVE_ID_IOS ?? "",
  process.env.EXPO_PUBLIC_ADMOB_NATIVE_ID_ANDROID ?? "",
);
export const ADMOB_BANNER_ID: string = pickByPlatform(
  process.env.EXPO_PUBLIC_ADMOB_BANNER_ID_IOS ?? "",
  process.env.EXPO_PUBLIC_ADMOB_BANNER_ID_ANDROID ?? "",
);
