# 부엉이 모바일: 에이전트가 알 프로젝트 사실

`.claude/skills`의 스킬은 여러 저장소가 함께 쓰는 규칙만 담고, 이 문서는 이 저장소에만 해당하는 사실을 담습니다.

## 먼저 읽을 문서

- [코드 스타일](docs/code-style.md)과 [구조](docs/structure.md)가 스킬보다 앞섭니다.
- 계층의 의존 방향과 도메인 목록은 [구조](docs/structure.md)에 있습니다.

## 검사 명령

넘기기 전에 아래 셋을 돌리고 결과를 보고에 싣습니다.

```bash
npm run typecheck
npm run lint
npm test
```

## 사용자가 이끌 일

아래는 계획을 먼저 내고 승인을 받은 뒤 시작합니다.

- 시작 흐름(스플래시 -> 위치 권한 -> 온보딩 -> 홈) 변경
- 위치와 공유 데이터 처리, 권한을 묻는 시점 변경
- 백엔드와 맞춰야 하는 API 필드 변경
- `app.json`/`eas.json` 변경, 저장된 기기 데이터 키 변경

## 기기에서만 확인되는 것

- 위치 권한 창, 백그라운드 위치, 광고, Kakao 지도 WebView, 실제 화면 모양은 검사 명령으로 확인되지 않습니다.
- 실기기나 dev build로 돌려 보지 않았으면 보고의 "확인하지 못한 것"에 적습니다.
- Expo 모듈은 `package.json`에 설치된 SDK 버전의 문서를 봅니다.

## 이미 쓰는 방식

| 하려는 일   | 쓰는 것                                                                 |
|-------------|-------------------------------------------------------------------------|
| 서버 요청   | `src/common/api/httpClient.ts`의 `api.get`/`post`/`put`/`delete`        |
| 사용자 안내 | `notify`                                                                |
| 기기 저장   | 도메인의 `api/*Storage.ts`, 그 안에서 `src/common/api/deviceStorage.ts` |
| 오류 구분   | `Error` 하위 클래스와 `instanceof`                                      |
