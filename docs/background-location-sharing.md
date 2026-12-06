# 백그라운드 위치 공유 (F1)

이 문서는 길안내 중 위치 공유가 백그라운드에서도 이어지는 방식과 필요한 조건을 설명합니다.

## 동작과 조건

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
