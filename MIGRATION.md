# 네이티브(RN) 전환 가이드 - 부엉이

현재 앱은 **하이브리드**다. 대부분 화면은 기존 웹앱을 `WebAppScreen`(WebView)으로 재사용하고, **첫
화면(`HomeScreen`)만 진짜 네이티브(RN 프리미티브)**로 이관했다. 화면을 하나씩 WebView 밖으로 옮기며 점진 전환한다.
이 문서는 그 방법과 순서를 정한다.

## 지금 상태

- `App.tsx`: `useState('home' | 'web')`로 네이티브/웹 분기(전환 시작점).
- `src/screens/HomeScreen.tsx`: **네이티브 시작 화면**(View/Text/Pressable + StyleSheet, slate/emerald 토큰).
- `src/screens/WebAppScreen.tsx`: 나머지 화면(WebView) + 네이티브 AdMob 브리지.

## 웹 -> RN 매핑(치환 규칙)

| 웹(현재)                | RN(Expo)                                                                        |
|-------------------------|---------------------------------------------------------------------------------|
| `<div>` / `<span>`      | `<View>` / `<Text>`                                                             |
| `<button>` / `<a>`      | `<Pressable>` / `<Text onPress>`                                                |
| Tailwind `className`    | **NativeWind**(className 유지) 또는 `StyleSheet`                                |
| react-router            | **react-navigation**(native-stack)                                              |
| Kakao Maps JS SDK       | `react-native-maps`(구글/애플) 또는 Kakao WebView 컴포넌트                      |
| sql.js(WASM)            | `expo-sqlite`                                                                   |
| `navigator.geolocation` | `expo-location`                                                                 |
| Web Share / clipboard   | `expo-sharing` / `expo-clipboard`                                               |
| Screen Wake Lock        | `expo-keep-awake`                                                               |
| `localStorage`          | `@react-native-async-storage/async-storage` (또는 민감정보 `expo-secure-store`) |
| lucide-react            | `lucide-react-native` (+ `react-native-svg`)                                    |
| sonner(토스트)          | `react-native-toast-message` 등                                                 |
| axios                   | 그대로 사용 가능                                                                |

## 권장 순서(의존도 낮은 것부터)

1. **정적/폼 화면**: 온보딩, 긴급 연락처, 설정. 지도/DB가 필요 없어 RN 치환이 쉽다.
2. **홈/목록**: `HomeScreen`을 실제 홈(최근 목적지, 집/학교/회사)으로 확장한다. 데이터는 `expo-sqlite`로 이관한다.
3. **검색/경로**: 장소검색, 경로비교. 도메인 로직(안전점수, 경로선택 순수함수)은 재사용하고 UI만 RN으로 옮긴다.
4. **지도 화면(최후)**: 길안내, 보호자 뷰어. 지도(react-native-maps 또는 WebView 지도)가 가장 큰 작업이다.

각 단계마다 해당 경로를 `WebAppScreen`에서 빼고 네이티브 스크린으로 스택에 추가한다.

## 스케일 업(다음 셋업)

- **react-navigation**(화면이 3개 이상 되면):

  ```bash
  npx expo install @react-navigation/native @react-navigation/native-stack react-native-screens
  ```

  `App.tsx`의 `useState` 분기를 `NavigationContainer` + `createNativeStackNavigator`로 교체한다.
- **NativeWind v4**(Tailwind className 재사용으로 웹 스타일 이식 비용 감소):

  ```bash
  npm i nativewind && npx expo install tailwindcss react-native-reanimated react-native-safe-area-context
  ```

  `tailwind.config.js`, `global.css`, `metro.config.js(withNativeWind)`, babel 프리셋을 추가한다(공식 문서 절차).
- **공유 로직 패키지화**: 웹 `src/features/*/`의 **순수 도메인 로직**(안전점수, 경로선택, 포맷터)을
  `import.meta.env`나 DOM 의존 없이 별도 워크스페이스 패키지로 추출하면 웹과 RN이 그대로 공유한다(UI만 각 플랫폼).

## 주의

- 웹 전용 API(위 표)는 RN에서 반드시 Expo 모듈로 치환해야 한다. 그대로 두면 런타임 오류가 난다.
- 화면을 옮길 때 웹앱의 해당 경로도 정리(중복 렌더 방지)하거나, WebView가 그 경로로 못 가게 막는다.
