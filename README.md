# 부엉이 모바일

## 코드 스타일

- React/TypeScript 코드는 간결하고 타입이 명확하게 읽히도록 작성한다.
- 상태·종류·구분 코드처럼 허용 값이 정해진 집합은 문자열 리터럴 `type` 대신 enum으로 선언한다. enum 멤버는 `UPPER_SNAKE_CASE`로 작성하고 enum 멤버로 비교·할당한다.
- 컴포넌트 스타일은 같은 폴더의 `컴포넌트명.styles.ts`에서 관리하고 `.tsx`에는 렌더링과 동작만 둔다.
- 버튼·카드·빈 상태처럼 독립적인 UI는 컴포넌트로 분리하고 전용 스타일도 해당 컴포넌트와 함께 둔다. 의미 없는 단일 태그 분리는 피한다.
- 스타일 이름이나 일부 값이 우연히 같아도 역할이 다르면 컴포넌트별로 유지한다. 의미와 전체 속성이 같고 함께 변경되는 값만 `theme.ts` 등으로 공유한다.
- 초기값이나 함수 반환값으로 분명한 타입은 TypeScript 추론에 맡기고 중복 타입 표기를 피한다.
- 백엔드 JSON 응답은 필드별 자료형이 선언된 DTO로 바로 받고 앱 모델로 변환한다. 백엔드가 보장하는 필드를 `typeof`로 중복 검사하지 않는다.
- 선택 필드는 API 경계에서 빈 문자열·빈 배열·0으로 정규화한다. 내부에서 `null`과 `undefined`를 같은 의미로 섞어 쓰지 않는다.
- 주석은 플랫폼 제약이나 비자명한 설계 이유에만 사용하고 코드·타입·함수명을 반복 설명하지 않는다.

Expo와 React Native로 구현한 네이티브 앱이다. 사용자 화면은 React Native 컴포넌트로 렌더링하며,
Kakao 지도만 `KakaoMapView` 내부의 제한된 WebView를 사용한다.

## 구조

- `App.tsx` — 시작 처리(`useAppStartup`) 결과에 따라 스플래시와 화면 스택 중 하나를 띄운다.
- `src/app/Providers.tsx` — 앱 전체를 감싸는 provider(React Query·안전 영역)와 상태 표시줄.
- `src/app/Router.tsx` — 네이티브 화면 스택(`<Stack.Screen>`)을 구성한다.
- `src/app` — 앱 시작 처리(`useAppStartup`)·스플래시·확인 대화상자 호스트·앱 정보 조회. 어떤 도메인도 아니다.
- `src/<도메인>` — `home`·`place`·`route`·`share`·`emergency`·`onboarding`·`legal`. 도메인마다 `screens`·`components`·`hooks`·`services`·`api`·`lib`·`types`·`enums` 를 필요한 만큼 갖는다. 기기 저장(AsyncStorage)도 그 도메인의 `api/*Storage.ts` 에 있다.
- `src/common` — 여러 도메인이 쓰는 것만(Kakao 지도·위치·HTTP 클라이언트·알림·테마·광고).
- 의존 방향: `screens → hooks → services → api → lib`. 다른 도메인은 같은 계층(훅 → 훅)이나 `types`·`enums` 로만 가져온다.
- 아이콘/스플래시: `assets/`(부엉이 브랜드, `app.json`에 배선).

## EAS 빌드(클라우드)

- CI: `../.github/workflows/mobile-build.yml`(수동 실행). 사전에 Expo 계정 + `npx eas init` + 저장소 Secret `EXPO_TOKEN` 필요.
- 로컬: `npx eas build --profile preview --platform android`(APK). 프로파일은 `eas.json`.

## 실행

```bash
cd mobile
npm install
```

### 1) Expo Go (빠른 확인 — 광고·백그라운드 위치 제외)

```bash
npx expo start   # QR을 Expo Go 앱으로 스캔
```

> `react-native-google-mobile-ads`와 백그라운드 위치는 Expo Go에서 동작하지 않는다.

### 2) Dev build (광고 포함 — 실제 동작)

```bash
npx expo run:android   # 또는  npx expo run:ios   (Android Studio / Xcode 필요)
# 또는 EAS dev client:  npx eas build --profile development --platform android
```

## 설정 (`.env` — `EXPO_PUBLIC_*` 환경변수)

`.env.example` 을 복사해 `.env` 를 만든다. `.env` 는 커밋하지 않는다.

- `EXPO_PUBLIC_API_BASE_URL`: 장소·경로·위치 공유 API 주소. dev 실행에서는 hostUri 로 자동 파생되고, 프로덕션 빌드에서만 이 값을 쓴다.
- `EXPO_PUBLIC_WEB_APP_URL`: Kakao 지도 WebView의 base URL. Kakao 콘솔에 등록된 HTTPS origin을 사용한다.
- `EXPO_PUBLIC_KAKAO_JS_KEY`: Kakao 지도 JavaScript 키.
- `EXPO_PUBLIC_ADMOB_INTERSTITIAL_ID_ANDROID` / `EXPO_PUBLIC_ADMOB_INTERSTITIAL_ID_IOS`: 전면광고 단위 ID(플랫폼별). 비우면 Google **테스트 전면광고**(`TestIds.INTERSTITIAL`)가 뜬다(계정/수익화 불요).
- `EXPO_PUBLIC_ADMOB_NATIVE_ID`: 네이티브 고급형 광고 단위 ID(홈 하단 `NativeAdCard`). 비우면 Google **테스트 네이티브 광고**(`TestIds.NATIVE`)가 뜬다.
- `EXPO_PUBLIC_ADMOB_BANNER_ID_ANDROID` / `EXPO_PUBLIC_ADMOB_BANNER_ID_IOS`: 배너 광고 단위 ID(플랫폼별). 비우면 Google **테스트 배너**(`TestIds.BANNER`)가 뜬다.
- `react-native-google-mobile-ads.android_app_id` / `ios_app_id`: `app.json` 플러그인 설정에 남는다. 둘 다 실서비스 App ID.

> **광고 ID 두 종류**: "앱 ID"(`ca-app-pub-…~…`, 물결표)는 `app.json` 플러그인에, "광고 단위 ID"(`ca-app-pub-…/…`, 슬래시)는
> 위 `.env`에 넣는다. 실 광고는 네이티브 앱에서만 렌더된다.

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

## 알려진 제약

- Kakao 지도는 컴포넌트 내부 WebView에서 동작하며 Kakao 콘솔 도메인 등록이 필요하다.
- 위치 기능은 iOS와 Android의 위치 권한이 필요하다.
- 광고와 백그라운드 위치는 Expo Go가 아닌 dev/EAS 빌드에서 검증해야 한다.
