# 부엉이 모바일

Expo와 React Native로 구현한 네이티브 앱입니다. 사용자 화면은 React Native 컴포넌트로 렌더링하며, Kakao 지도만
`KakaoMapView` 내부의 제한된 WebView를 사용합니다.

## 코드 스타일

- React/TypeScript 코드는 간결하고 타입이 명확하게 읽히도록 작성합니다.
- 상태, 종류, 구분 코드처럼 허용 값이 정해진 집합은 문자열 리터럴 `type` 대신 enum으로 선언합니다.
  enum 멤버는 `UPPER_SNAKE_CASE`로 작성하고 enum 멤버로 비교/할당합니다.
- 컴포넌트 스타일은 같은 폴더의 `컴포넌트명.styles.ts`에서 관리하고 `.tsx`에는 렌더링과 동작만 둡니다.
- 버튼, 카드, 빈 상태처럼 독립적인 UI는 컴포넌트로 분리하고 전용 스타일도 해당 컴포넌트와 함께 둡니다.
  의미 없는 단일 태그 분리는 피합니다.
- 스타일 이름이나 일부 값이 우연히 같아도 역할이 다르면 컴포넌트별로 유지합니다. 의미와 전체 속성이 같고 함께
  변경되는 값만 `theme.ts` 등으로 공유합니다.
- 함수의 매개변수는 한 줄로 받습니다. 한 줄이 120자를 넘을 때만 매개변수마다 줄을 나눕니다.
- 자료형 선언은 필수입니다. 변수, 상수, 구조 분해, 함수의 매개변수와 반환 타입, `useState`/`useRef`의 타입 인자를
  모두 적고 추론에 맡기지 않습니다. `eslint`의 `typedef`, `explicit-function-return-type` 규칙이 검사합니다.
  객체를 돌려주는 훅은 훅 파일에 `export interface`로 반환 타입을 선언합니다. 예외는 `StyleSheet.create`로 만드는
  `*.styles.ts`의 `styles`와, 구조 분해하지 않는 콜백 매개변수(`items.map((item) => ...)`)입니다.
- 백엔드 JSON 응답은 필드별 자료형이 선언된 DTO로 바로 받고 앱 모델로 변환합니다. 백엔드가 보장하는 필드를
  `typeof`로 중복 검사하지 않습니다.
- 선택 필드는 API 경계에서 빈 문자열, 빈 배열, 0으로 정규화합니다. 내부에서 `null`과 `undefined`를 같은 의미로
  섞어 쓰지 않습니다. "없음"은 상태 enum이나 판별 유니온으로 표현합니다.
- 화면은 받은 값을 그리기만 합니다. 판단은 훅과 서비스에 둡니다. 훅에는 최소한만 담고, React 없이 쓸 수 있는 판단과
  계산은 `services`의 순수 함수로 뺍니다.
- 서버 요청은 `src/common/api/httpClient.ts`의 `api.get`/`api.post`/`api.put`/`api.delete`로만 보냅니다. 경로는 상수로
  빼지 않고 호출하는 자리에 문자열로 적습니다.
- 코드는 주석 없이 이름과 구조만으로 이해되게 작성합니다. 주석을 지웠을 때 바로 이해되지 않는 코드는 이름이나
  구조를 고칩니다. 주석은 `TODO`처럼 코드로 표현할 수 없는 할 일과, 라이브러리 기능을 쓰는 곳에 붙이는 공식 문서
  링크에만 씁니다.

## 구조

- `index.ts`: 앱의 시작점입니다. 백그라운드 위치 작업을 등록하고 `App`을 띄웁니다. 백그라운드 작업은 화면 없이
  앱이 깨어날 때도 등록돼 있어야 해서 컴포넌트 밖인 여기에 둡니다.
- `App.tsx`: `Providers` 안에 `StartupFlow`를 띄웁니다. 그 밖의 코드는 두지 않습니다.
- `src/app`: 어떤 도메인에도 속하지 않는 앱 조립 파일을 둡니다.
  - `Providers.tsx`: 앱 전체를 감싸는 provider(React Query, 안전 영역, 내비게이션)와 상태 표시줄입니다.
  - `providerConfig.ts`: provider에 넘기는 `queryClient`와 `navigationTheme`입니다.
  - `StartupFlow.tsx`: 스플래시, 온보딩(처음일 때), 화면 스택 순서로 띄웁니다. 온보딩을 봤는지는 여기서 읽고
    판단합니다.
  - `Router.tsx`: 네이티브 화면 스택(`<Stack.Screen>`)을 구성합니다. 위치 권한 화면(권한이 없을 때), 홈 순서로
    시작합니다.
- `src/splash`: 시작 준비를 맡습니다. 위치 예열과 광고 초기화를 시작합니다. `SplashScreen`이 서버 앱
  정보, 현재 위치의 국가, 최소 노출 시간을 모두 기다린 뒤 결과를 `StartupFlow`에 넘깁니다. 이 화면은 "화면은
  그리기만 한다"의 예외로, 시작 훅들을 직접 잇습니다. 판단은 `services/startup.ts`에 있습니다. 현재 위치가 한국 밖이면
  들어가지 않습니다. GPS로 위치를 모르면 서버가 접속 IP로 본 국가(`/api/app-info`의 `ipCountryCode`)를 따르고, 둘 다
  모르면 막지 않습니다. 기다리는 동안에는 안내 문구를 띄우지 않고, 들어갈 수 없을 때만 이유와 다시 시도 버튼을 보여
  줍니다. 버전 판정과 업데이트 안내도 여기에서 끝냅니다. 지원이 끝난 버전이면 업데이트 알림 뒤에 앱을 끄고,
  권장 업데이트는 안내 창에 답한 뒤에 넘어갑니다.
- `src/<도메인>`: `home`, `place`, `route`, `map`, `share`, `emergency`, `onboarding`, `legal`, `splash`입니다. 도메인마다
  `screens`, `components`, `hooks`, `services`, `api`, `lib`, `types`, `enums`를 필요한 만큼 갖습니다. 기기
  저장(AsyncStorage)도 그 도메인의 `api/*Storage.ts`에 있습니다.
- `src/map`: Kakao 지도입니다. `KakaoMapView`와 WebView에 명령을 보내고 메시지를 받는 훅이 있습니다.
- `src/common`: 여러 도메인이 쓰는 것만 둡니다(위치, HTTP 클라이언트, 알림, 테마, 광고, 하단 탭).
- 계층이 맡는 일: `screens`는 그리기, `hooks`는 상태와 부수 효과 잇기, `services`는 React 없는 판단과 변환, `api`는
  서버 요청과 기기 저장, `lib`은 작은 도구입니다.
- 의존 방향은 `screens -> hooks -> services -> api -> lib`입니다. 다른 도메인은 같은 계층(훅 -> 훅)이나
  `types`, `enums`로만 가져옵니다.
- 아이콘/스플래시: `assets/`(부엉이 브랜드, `app.json`에 배선)에 있습니다.

## 에이전트 스킬

에이전트가 이 저장소에서 코드를 쓰거나 고치거나 리뷰할 때 `.claude/skills`의 스킬을 함께 적용합니다. 스킬과 이
문서가 어긋나면 이 문서를 따릅니다.

| 스킬                         | 맡는 일                                                                |
|------------------------------|------------------------------------------------------------------------|
| `agentic-coding`             | 일하는 순서, 확인, 보고                                                |
| `principle-simplicity`       | 쉬운 낱말, 한 개념 한 낱말, 불필요한 분기와 주석 줄이기                |
| `principle-minimal-change`   | 요청이 지목한 범위만 고치기, 리팩터링과 동작 변경 분리                 |
| `principle-change-points`    | 고칠 곳을 한 곳으로 모으기, enum 분기의 빠짐 검사                      |
| `principle-data-flow`        | 경계 양쪽의 자료형 일치, 단일 원본과 파생값                            |
| `frontend-fundamentals`      | 변경하기 쉬운 코드의 4가지 기준(가독성, 예측 가능성, 응집도, 결합도)   |
| `ts-types`                   | 타입 선언: `unknown`, `type`/`interface`, enum, `Record`               |
| `ts-narrowing`               | 분기에서 타입 좁히기, 판별 유니온, `never` 검사                        |
| `ts-generics`                | 제네릭, 유틸리티 타입, 조건부 타입                                     |
| `ts-api`                     | 서버 통신: `api.get`/`post`/`put`/`delete`, DTO, 오류 클래스           |
| `ts-react`                   | 컴포넌트와 훅의 타입, 상태 위치                                        |
| `ts-project`                 | 타입 검사, tsconfig, 타입 파일 위치                                    |
| `vercel-react-native-skills` | React Native/Expo 성능과 UI 패턴: 목록, 애니메이션, 내비게이션, 렌더링 |

- `vercel-react-native-skills`는 아래 명령으로 설치한 뒤 `.agents/skills`에서 `.claude/skills`로 옮겼습니다. 설치한
  버전은 `skills-lock.json`에 기록됩니다. 다시 설치하거나 갱신하면 `.agents`가 다시 생기므로 같은 방법으로 옮깁니다.

  ```bash
  npx skills add https://github.com/vercel-labs/agent-skills --skill vercel-react-native-skills
  ```

- 이 스킬이 권하는 라이브러리(FlashList, expo-image, Reanimated 등)는 설치되어 있지 않으면 바로 도입하지 않습니다.
  의존성 추가는 먼저 사용자에게 묻습니다.

## 검사

```bash
npm run typecheck
npm run lint
npm test
```

세 명령이 모두 통과해야 합니다. `lint`는 경고도 0개로 유지합니다.

## EAS 빌드(클라우드)

- CI: `.github/workflows/mobile-build.yml`(수동 실행)입니다. 사전에 Expo 계정, `npx eas init`, 저장소 Secret
  `EXPO_TOKEN`이 필요합니다.
- 로컬: `npx eas build --profile preview --platform android`(APK)로 빌드합니다. 프로파일은 `eas.json`에 있습니다.

## 실행

```bash
npm install
```

### Expo Go (빠른 확인, 광고/백그라운드 위치 제외)

```bash
npx expo start   # QR을 Expo Go 앱으로 스캔
```

> `react-native-google-mobile-ads`와 백그라운드 위치는 Expo Go에서 동작하지 않습니다.

### Dev build (광고 포함, 실제 동작)

```bash
npx expo run:android   # 또는  npx expo run:ios   (Android Studio / Xcode 필요)
# 또는 EAS dev client:  npx eas build --profile development --platform android
```

## 설정 (`.env`: `EXPO_PUBLIC_*` 환경변수)

`.env.example`을 복사해 `.env`를 만듭니다. `.env`는 커밋하지 않습니다.

- `EXPO_PUBLIC_API_BASE_URL`: 장소/경로/위치 공유 API 주소입니다. dev 실행에서는 hostUri로 자동 파생되고, 프로덕션
  빌드에서만 이 값을 씁니다.
- `EXPO_PUBLIC_WEB_APP_URL`: Kakao 지도 WebView의 base URL입니다. Kakao 콘솔에 등록된 HTTPS origin을 사용합니다.
- `EXPO_PUBLIC_KAKAO_JS_KEY`: Kakao 지도 JavaScript 키입니다.
- `EXPO_PUBLIC_ADMOB_INTERSTITIAL_ID_ANDROID` / `EXPO_PUBLIC_ADMOB_INTERSTITIAL_ID_IOS`: 전면광고 단위
  ID(플랫폼별)입니다. 개발 빌드는 이 값과 상관없이 Google **테스트 전면광고**(`TestIds.INTERSTITIAL`)를 쓰고, 배포
  빌드는 이 값을 쓰며 비우면 광고를 띄우지 않습니다.
- `EXPO_PUBLIC_ADMOB_NATIVE_ID`: 네이티브 고급형 광고 단위 ID(도착 완료 화면의 `NativeAdCard`)입니다. 개발 빌드는 이 값과
  상관없이 Google **테스트 네이티브 광고**(`TestIds.NATIVE`)를 쓰고, 배포 빌드는 이 값을 쓰며 비우면 광고를 띄우지
  않습니다.
- `EXPO_PUBLIC_ADMOB_BANNER_ID_ANDROID` / `EXPO_PUBLIC_ADMOB_BANNER_ID_IOS`: 배너 광고 단위 ID(플랫폼별)입니다.
  개발 빌드는 이 값과 상관없이 Google **테스트 배너**(`TestIds.BANNER`)를 쓰고, 배포 빌드는 이 값을 쓰며 비우면 광고를
  띄우지 않습니다.
- `react-native-google-mobile-ads.android_app_id` / `ios_app_id`: `app.json` 플러그인 설정에 남습니다. 둘 다
  실서비스 App ID입니다.

> **광고 ID 두 종류**: "앱 ID"(`ca-app-pub-...~...`, 물결표)는 `app.json` 플러그인에, "광고 단위
> ID"(`ca-app-pub-.../...`, 슬래시)는 위 `.env`에 넣습니다. 실 광고는 네이티브 앱에서만 렌더됩니다.

## 백그라운드 위치 공유 (F1)

길안내 중 공유가 켜져 있으면, 앱이 백그라운드로 가거나 화면이 꺼져도 보호자에게 위치가 **계속** 전달됩니다.

- **동작**: 포그라운드에서는 5초 전송 루프(`src/share/services/shareLocationLoop.ts`)가 잔여 거리/시간을 포함해
  보냅니다. 앱이 백그라운드로 가면 `useBackgroundSharing`의 `AppState` 게이트가 OS 백그라운드 위치
  태스크(`src/share/api/backgroundShareLocation.ts`)로 전환해 좌표만 전송합니다. 포그라운드로 돌아오면 태스크를 멈춰 다시 루프에 맡깁니다(이중 전송 방지). 헤드리스
  태스크라 활성 공유는 저장소(`loadActiveShare`)에서 읽습니다.
- **필수 조건**: 백그라운드 위치는 **Expo Go에서 동작하지 않습니다**. 광고와 마찬가지로 dev/EAS 빌드가 필요합니다.
  iOS는 위치 권한을 **'항상 허용'**으로 받아야 하고(공유 시작 시 프롬프트), Android는 추적 중 **지속
  알림**(포그라운드 서비스)이 뜹니다. 네이티브 권한/모드는 `app.json`의 `expo-location` 플러그인이
  구성합니다(`isIosBackgroundLocationEnabled` / `isAndroid{Background,ForegroundService}Enabled`).
- **권한 거부 시**: 조용히 포그라운드 전용으로 degrade합니다. 백그라운드 전환 시 전송이 멈추지만, 서버 워치독과
  보호자 페이지가 '위치 멈춤/예정 초과'로 경고합니다(F2). **실기기 검증이 필요합니다**. 타입 검사, lint, jest로는
  확인할 수 없습니다.

## 알려진 제약

- Kakao 지도는 컴포넌트 내부 WebView에서 동작하며 Kakao 콘솔 도메인 등록이 필요합니다.
- 위치 기능은 iOS와 Android의 위치 권한이 필요합니다.
- 위치 권한은 위치 권한 화면에서만 묻습니다. 이 화면은 스플래시와 온보딩 다음, 홈 앞에 나옵니다. 권한이 없으면 앱을 켤
  때마다 이 화면이 나오고, "나중에 할게요"로 넘어갈 수 있습니다. 더 물을 수 없으면 설정 열기로 안내합니다. 다른 화면은
  권한 상태만 확인하고, 백그라운드 위치 권한만 공유를 켤 때 따로 묻습니다.
- 광고와 백그라운드 위치는 Expo Go가 아닌 dev/EAS 빌드에서 검증해야 합니다.
