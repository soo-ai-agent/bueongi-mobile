# 설정

이 문서는 `.env`의 `EXPO_PUBLIC_*` 환경변수와 `app.json`의 광고 설정을 설명합니다.

## 환경변수

`.env.example`을 복사해 `.env`를 만듭니다. `.env`는 커밋하지 않습니다.

- `EXPO_PUBLIC_API_BASE_URL`: 장소/경로/위치 공유 API 주소입니다. dev 실행에서는 hostUri로 자동 파생되고, 프로덕션
  빌드에서만 이 값을 씁니다.
- `EXPO_PUBLIC_WEB_APP_URL`: Kakao 지도 WebView의 base URL입니다. Kakao 콘솔에 등록된 HTTPS origin을 사용합니다.
- `EXPO_PUBLIC_KAKAO_JS_KEY`: Kakao 지도 JavaScript 키입니다.
- `EXPO_PUBLIC_ADMOB_INTERSTITIAL_ID_ANDROID` / `EXPO_PUBLIC_ADMOB_INTERSTITIAL_ID_IOS`: 전면광고 단위
  ID(플랫폼별)입니다. 개발 빌드는 이 값과 상관없이 Google **테스트 전면광고**(`TestIds.INTERSTITIAL`)를 쓰고, 배포
  빌드는 이 값을 쓰며 비우면 광고를 띄우지 않습니다.
- `EXPO_PUBLIC_ADMOB_NATIVE_ID_ANDROID` / `EXPO_PUBLIC_ADMOB_NATIVE_ID_IOS`: 네이티브 고급형 광고 단위
  ID(플랫폼별, 도착 완료 화면의 `NativeAdCard`)입니다. 개발 빌드는 이 값과 상관없이 Google **테스트 네이티브
  광고**(`TestIds.NATIVE`)를 쓰고, 배포 빌드는 이 값을 쓰며 비우면 광고를 띄우지 않습니다.
- `EXPO_PUBLIC_ADMOB_BANNER_ID_ANDROID` / `EXPO_PUBLIC_ADMOB_BANNER_ID_IOS`: 배너 광고 단위 ID(플랫폼별)입니다.
  개발 빌드는 이 값과 상관없이 Google **테스트 배너**(`TestIds.BANNER`)를 쓰고, 배포 빌드는 이 값을 쓰며 비우면 광고를
  띄우지 않습니다.
- `react-native-google-mobile-ads.android_app_id` / `ios_app_id`: `app.json` 플러그인 설정에 남습니다. 둘 다
  실서비스 App ID입니다.

> **광고 ID 두 종류**: "앱 ID"(`ca-app-pub-...~...`, 물결표)는 `app.json` 플러그인에, "광고 단위
> ID"(`ca-app-pub-.../...`, 슬래시)는 위 `.env`에 넣습니다. 실 광고는 네이티브 앱에서만 렌더됩니다.
