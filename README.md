# 부엉이 모바일 (Expo 래퍼)

기존 bueongi **웹앱을 React Native WebView로 감싼** Expo 앱이다. UI/화면은 웹앱(`../frontend-src/src`)을 그대로
재사용하고, 웹에서 불가능한 것(**네이티브 AdMob 전면광고**)만 브리지로 잇는다.

- 귀가 완료 → 웹이 `{ type: 'interstitial:show' }` 전송 → 네이티브가 실제 전면광고 노출 → 닫힘 시
  `{ type: 'interstitial:dismissed' }` → 웹이 홈 이동을 잇는다.
- 웹 측 배선: `../frontend-src/src/features/ads/nativeInterstitialBridge.ts` · `useInterstitialAd.ts`
- 네이티브 측: `src/screens/WebAppScreen.tsx`(WebView + 메시지) · `src/useNativeInterstitial.ts`(AdMob)

## 구조
- `App.tsx` — 첫 화면은 **네이티브**(`HomeScreen`), '시작하기'로 웹앱(`WebAppScreen`) 진입. (네이티브 전환 시작점)
- `src/screens/HomeScreen.tsx` — 진짜 RN 프리미티브로 만든 시작 화면. 하단에 네이티브 고급형 광고(`components/NativeAdCard.tsx`).
- `src/screens/WebAppScreen.tsx` — 기존 웹앱 WebView + AdMob 전면광고 브리지.
- 화면을 하나씩 네이티브로 옮기는 방법·순서: **`MIGRATION.md`**.
- 아이콘/스플래시: `assets/`(부엉이 브랜드, `app.json`에 배선).

## EAS 빌드(클라우드)
- CI: `../.github/workflows/mobile-build.yml`(수동 실행). 사전에 Expo 계정 + `npx eas init` + 저장소 Secret `EXPO_TOKEN` 필요.
- 로컬: `npx eas build --profile preview --platform android`(APK). 프로파일은 `eas.json`.

## 실행

```bash
cd mobile
npm install
```

### 1) Expo Go (빠른 확인 — WebView만, 광고 제외)
```bash
npx expo start   # QR을 Expo Go 앱으로 스캔
```
> `react-native-google-mobile-ads`는 네이티브 모듈이라 **Expo Go에선 광고가 뜨지 않는다**(WebView 화면만 확인).

### 2) Dev build (광고 포함 — 실제 동작)
```bash
npx expo run:android   # 또는  npx expo run:ios   (Android Studio / Xcode 필요)
# 또는 EAS dev client:  npx eas build --profile development --platform android
```

## 설정 (`app.json` → `expo.extra`)
- `webAppUrl`: WebView가 로드할 bueongi 웹앱 URL. **기기에서 닿을 수 있어야 한다.**
  - 운영: 배포된 https URL(유효 인증서).
  - 로컬 dev: `https://<PC의 LAN IP>:3619`. 단, vite dev는 **자체서명 인증서**라 WebView가 거부한다 →
    배포 URL이나 유효 인증서(사내 CA/터널)를 쓰는 걸 권장.
- `admobInterstitialId`: 전면광고 단위 ID. 비우면 Google **테스트 전면광고**(`TestIds.INTERSTITIAL`)가 뜬다(계정/수익화 불요).
- `admobNativeId`: 네이티브 고급형 광고 단위 ID(홈 하단 `NativeAdCard`). 비우면 Google **테스트 네이티브 광고**(`TestIds.NATIVE`)가 뜬다.
- `react-native-google-mobile-ads.android_app_id` / `ios_app_id`: 현재 **Google 테스트 App ID**. 실서비스는 콘솔 값으로 교체.

> **광고 ID 두 종류**: "앱 ID"(`ca-app-pub-…~…`, 물결표)는 여기 `app.json`에, "광고 단위 ID"(`ca-app-pub-…/…`, 슬래시)는
> 위 `extra`(네이티브) / 웹은 `.env`의 `VITE_ADMOB_*`에 넣는다. 웹은 AdMob SDK가 없어 **자리표시자**만, 실 광고는 이 네이티브 앱에서만 렌더된다.

## 백그라운드 위치 공유 (F1)
길안내 중 공유가 켜져 있으면, 앱이 백그라운드로 가거나 화면이 꺼져도 보호자에게 위치가 **계속** 전달된다.
- **동작**: 포그라운드에선 `NavigationScreen`의 5초 전송 루프가(잔여 거리/시간 포함) 담당하고, 앱이 백그라운드로
  가면 `AppState` 게이트가 OS 백그라운드 위치 태스크(`src/api/backgroundShareLocation.ts`)로 전환해 좌표만 전송한다.
  포그라운드로 돌아오면 태스크를 멈춰 다시 루프에 맡긴다(이중 전송 방지). 헤드리스 태스크라 활성 공유는
  저장소(`loadActiveShare`)에서 읽는다.
- **필수 조건(정직)**: 백그라운드 위치는 **Expo Go에서 동작하지 않는다** — dev/EAS 빌드 필요(광고와 동일).
  iOS는 위치 권한을 **'항상 허용'** 으로 받아야 하고(공유 시작 시 프롬프트), Android는 추적 중 **지속 알림**
  (포그라운드 서비스)이 뜬다. 네이티브 권한/모드는 `app.json`의 `expo-location` 플러그인이 구성한다
  (`isIosBackgroundLocationEnabled` / `isAndroid{Background,ForegroundService}Enabled`).
- **권한 거부 시**: 조용히 포그라운드-only로 degrade한다(백그라운드 전환 시 전송이 멈추지만, 서버 워치독+보호자
  페이지가 '위치 멈춤/예정 초과'로 경고 — F2). **실기기 검증 필요**(이 환경은 tsc만 가능, 시뮬레이터·EAS 불가).

## 알려진 제약 (정직)
- **UI는 WebView 렌더**(진짜 네이티브 위젯 아님). 진짜 네이티브 UI가 필요하면 화면을 RN 프리미티브로 재작성해야 한다.
- **Kakao 지도**: WebView가 로드하는 https 페이지에서 동작하며, Kakao 콘솔에 해당 도메인 등록이 필요할 수 있다.
- **현재 위치**: iOS `NSLocationWhenInUseUsageDescription` / Android 위치 권한이 있어야 WebView geolocation이 동작한다(app.json에 선언됨).
- **자체서명 인증서**: dev vite 서버(3619)는 자체서명이라 실기기 WebView에서 바로 안 열린다(위 webAppUrl 참고).
