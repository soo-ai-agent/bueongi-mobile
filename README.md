# 부엉이 모바일

Expo와 React Native로 구현한 네이티브 앱입니다. 사용자 화면은 React Native 컴포넌트로 렌더링하며, Kakao 지도만
`KakaoMapView` 내부의 제한된 WebView를 사용합니다.

이 문서는 목차입니다. 내용은 `docs` 아래 문서에 주제별로 있습니다.

`.claude/skills`의 스킬이 "저장소 문서"라고 부르는 것은 [코드 스타일](docs/code-style.md), [구조](docs/structure.md)
문서와 [`CLAUDE.md`](CLAUDE.md)입니다.

## 문서

| 문서                                                           | 내용                                             |
|----------------------------------------------------------------|--------------------------------------------------|
| [앱 화면 소개](docs/screens.md)                                | 화면별 캡처와 역할, 화면이 이어지는 순서         |
| [코드 스타일](docs/code-style.md)                              | 타입 선언, enum, 스타일 파일, 주석, 서버 요청    |
| [구조](docs/structure.md)                                      | 폴더, 도메인, 계층이 맡는 일, 의존 방향          |
| [에이전트 스킬](docs/agent-skills.md)                          | `.claude/skills`의 스킬 목록과 설치 방법         |
| [실행, 검사, 빌드](docs/development.md)                        | Expo Go, dev build, 타입 검사/lint/test, EAS     |
| [설정](docs/configuration.md)                                  | `.env`의 `EXPO_PUBLIC_*` 환경변수, 광고 ID       |
| [백그라운드 위치 공유](docs/background-location-sharing.md)    | 공유가 백그라운드에서 이어지는 방식과 필요 조건  |
| [알려진 제약](docs/known-limitations.md)                       | 지도, 위치 권한, 광고의 환경 제약                |

## 빠른 시작

```bash
npm install
npx expo start
```

변경을 올리기 전에 아래 세 명령이 모두 통과해야 합니다.

```bash
npm run typecheck
npm run lint
npm test
```
