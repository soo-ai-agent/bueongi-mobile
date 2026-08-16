import appConfig from "../../../app.json";

const { extra } = appConfig.expo;

export const API_BASE_URL = extra.apiBaseUrl;
export const WEB_APP_URL = extra.webAppUrl;
export const KAKAO_JS_KEY = extra.kakaoJsKey;
export const ADMOB_INTERSTITIAL_ID = extra.admobInterstitialId;
export const ADMOB_NATIVE_ID = extra.admobNativeId;
