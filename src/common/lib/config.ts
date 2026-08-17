import Constants from "expo-constants";
import appConfig from "../../../app.json";

const { extra } = appConfig.expo;

const BACKEND_PORT: number = 8119;

/**
 * dev(Expo Go·dev client)에서는 번들을 내려준 개발 머신 주소에서 API 주소를 파생한다.
 * localhost 는 폰에서 폰 자신을 가리켜 쓸 수 없고, LAN IP 하드코딩은 공유기가 바뀔 때마다
 * 조용히 전량 실패했다(2026-08-17 실측: 낡은 IP + 타 프로젝트 포트). 폰이 번들을 받아온
 * 주소(hostUri)는 항상 지금 통하는 개발 머신 주소라 그것을 재사용한다.
 * 프로덕션 빌드는 hostUri 가 없으므로 app.json 설정값을 쓴다.
 */
function resolveApiBaseUrl(): string {
  const hostUri: string | undefined = Constants.expoConfig?.hostUri;
  if (hostUri) {
    const host: string = hostUri.split(":")[0];
    return `http://${host}:${BACKEND_PORT}`;
  }
  return extra.apiBaseUrl;
}

export const API_BASE_URL = resolveApiBaseUrl();
export const WEB_APP_URL = extra.webAppUrl;
export const KAKAO_JS_KEY = extra.kakaoJsKey;
export const ADMOB_INTERSTITIAL_ID = extra.admobInterstitialId;
export const ADMOB_NATIVE_ID = extra.admobNativeId;
export const ADMOB_BANNER_ID = extra.admobBannerId;
