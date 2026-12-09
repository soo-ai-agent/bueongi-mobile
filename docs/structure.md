# 구조

이 문서는 부엉이 모바일의 폴더, 계층, 의존 방향을 설명합니다. 코드를 적는 규칙은 [코드 스타일](code-style.md)에서
다룹니다.

## 폴더와 계층

- `index.ts`: 앱의 시작점입니다. 백그라운드 위치 작업을 등록하고 `App`을 띄웁니다. 백그라운드 작업은 화면 없이
  앱이 깨어날 때도 등록돼 있어야 해서 컴포넌트 밖인 여기에 둡니다.
- `App.tsx`: `Providers` 안에 `StartupFlow`를 띄웁니다. 그 밖의 코드는 두지 않습니다.
- `src/app`: 어떤 도메인에도 속하지 않는 앱 조립 파일을 둡니다.
  - `Providers.tsx`: 앱 전체를 감싸는 provider(React Query, 안전 영역, 내비게이션)와 상태 표시줄입니다.
  - `providerConfig.ts`: provider에 넘기는 `queryClient`와 `navigationTheme`입니다.
  - `StartupFlow.tsx`: `OnboardingGate` 안에 `Router`를 넣고, 기다리는 동안 보일 `SplashScreen`을 넘깁니다. 시작
    준비가 끝났는지만 갖고, 도메인의 훅은 부르지 않습니다.
  - `Router.tsx`: 본 화면의 네이티브 스택(`<Stack.Screen>`)을 등록합니다. 훅도 props도 없습니다.
- `src/onboarding`: 본 화면에 들어가기 전 단계를 맡습니다. `screens/OnboardingGate.tsx`가 온보딩을 봤는지, 동의했는지,
  광고 추적 안내가 필요한지를 스플래시와 함께 읽습니다. 처음이면 온보딩을, 아니면 `screens/EntryStack.tsx`를
  그립니다. `EntryStack`은 위치 권한 화면(권한이 없을 때), 이용 동의(동의한 적이 없을 때), 광고 추적 안내(iOS에서
  아직 묻지 않았을 때)를 차례로 띄우고, 끝나면 넘겨받은 본 화면을 그립니다. 순서는 `services/entryStep.ts`가
  정합니다.
- `src/splash`: 시작 준비를 맡습니다. 위치 예열과 광고 초기화를 시작합니다. `SplashScreen`이 훅을 각각 부릅니다.
  `useStartupCheck`는 서버 앱 정보와 현재 위치의 국가를 확인하고, `useSplashDelay`는 최소 노출 시간을,
  `useUpdateNotice`는 업데이트 안내를 맡습니다. 모두 끝나면 `useStartupReady`가 `StartupFlow`에 알립니다.
  판단은 `services/startup.ts`에 있습니다. 현재 위치가 한국 밖이면 들어가지 않습니다. GPS로 위치를 모르면 서버가
  접속 IP로 본 국가(`/api/app-info`의 `ipCountryCode`)를 따르고, 둘 다 모르면 막지 않습니다. 기다리는 동안에는
  안내 문구를 띄우지 않습니다. 한국 밖이거나 서버에 닿지 못해 들어갈 수 없을 때만 이유와 다시 시도 버튼을 보여
  줍니다. 버전 판정과 업데이트 안내도 여기에서 끝냅니다. 지원이 끝난 버전이면 업데이트 알림 뒤에 앱을 끄고, 권장
  업데이트는 안내 창에 답한 뒤에 넘어갑니다.
- `src/<도메인>`: `home`, `place`, `route`, `map`, `share`, `onboarding`, `legal`, `splash`입니다. 도메인마다
  `screens`, `components`, `hooks`, `services`, `api`, `lib`, `types`, `enums`를 필요한 만큼 갖습니다. 기기
  저장도 그 도메인의 `api/*Storage.ts`에 있습니다. AsyncStorage는 직접 부르지 않고
  `src/common/api/deviceStorage.ts`의 `readStored`, `writeStored`, `removeStored`로만 씁니다.
- `src/map`: Kakao 지도입니다. `KakaoMapView`와 WebView에 명령을 보내고 메시지를 받는 훅이 있습니다.
- `src/common`: 여러 도메인이 쓰는 것만 둡니다(위치, HTTP 클라이언트, 알림, 테마, 광고, 순서 큐).
- 기기 저장을 읽고 고쳐 쓰는 일(최근 목적지)은 `src/common/lib/queue.ts`의 순서 큐로 하나씩 처리합니다. 집
  주소는 한 곳만 통째로 덮어쓰고, 저장분을 읽지 못하면 등록 전으로 봅니다.
- 화면 흐름: 홈 -> 장소 검색 -> 경로 비교 -> 안내 -> 도착입니다. 홈의 집 카드와 최근 목적지는 검색을 건너뛰고
  경로 비교로 갑니다. 경로 비교의 출발 버튼("안심 경로로 출발" 등)이 바로 안내를 시작합니다. 권한/라이선스 안내는 홈 시트 아래 링크로
  엽니다.
- 집 주소는 집 주소 등록 화면(`HomeSetup`)에서 저장합니다. 지도를 움직여 가운데 핀을 집 위치에 맞추면 지도가 그
  좌표의 주소를 알려 주고, 상세 주소와 함께 "집"이라는 이름으로 저장합니다. 화면의 검색창은 장소 검색을 집 주소
  모드로 열고, 고른 장소로 지도를 옮깁니다. 주소를 찾지 못한 자리는 저장할 수 없습니다.
- 최근 목적지는 기록한 시각을 함께 저장하고, 홈에서 "오늘", "어제", "11월 2일"처럼 보여 줍니다. 검색 결과에는 현재
  위치에서의 직선 거리를 적습니다.
- 계층이 맡는 일: `screens`는 그리기, `hooks`는 상태와 부수 효과 잇기, `services`는 React 없는 판단과 변환, `api`는
  서버 요청과 기기 저장, `lib`은 작은 도구입니다.
- 의존 방향은 `screens -> components -> hooks -> services -> api -> lib`입니다. 아래 계층은 위 계층을 가져오지
  않습니다. `types`와 `enums`는 모든 계층이 가져오고, 둘은 다른 계층을 가져오지 않습니다.
- 다른 도메인은 같은 계층이나 `types`, `enums`로만 가져옵니다. 화면만 다른 도메인의 `components`와 `hooks`도
  씁니다. 훅은 다른 훅을 부르지 않으므로, 다른 도메인의 훅은 화면이 불러 결과를 인자로 넘깁니다.
- `src/app`은 도메인의 `screens`, `types`, `enums`와 `src/common`만 가져옵니다. `src/common`은 도메인을 가져오지
  않습니다.
- 위 세 규칙은 `__tests__/common/lib/importBoundaries.test.ts`가 검사합니다. 예외 목록은 없습니다. 고치는 방법은
  `import-boundaries` 스킬에 있습니다.
- 아이콘/스플래시: `assets/`(부엉이 브랜드, `app.json`에 배선)에 있습니다.
- 디자인 토큰과 공용 조각: 색, 모서리, 글자 크기는 `src/common/lib/theme.ts`에 있습니다. 아이콘은
  `src/common/enums/icon.ts`의 `IconName`과 `src/common/components/Icon.tsx`로만 그립니다(Ionicons, 값이 `mci:`로
  시작하면 MaterialCommunityIcons). 버튼, 뒤로 버튼, 바텀시트, 시트 손잡이, 확인 창은 `src/common/components`의
  `Button`, `BackButton`, `BottomSheet`, `SheetHandle`, `ConfirmSheet`를 씁니다.
