# 실행, 검사, 빌드

이 문서는 앱을 로컬에서 실행하고, 변경을 검사하고, EAS로 빌드하는 방법을 설명합니다. 환경변수는
[설정](configuration.md)에서 다룹니다.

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
