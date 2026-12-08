# 에이전트 스킬

이 문서는 에이전트가 이 저장소에서 함께 적용하는 스킬과 설치 방법을 설명합니다.

## 스킬 목록

에이전트가 이 저장소에서 코드를 쓰거나 고치거나 리뷰할 때 `.claude/skills`의 스킬을 함께 적용합니다. 스킬과
[코드 스타일](code-style.md), [구조](structure.md) 문서가 어긋나면 문서를 따릅니다.

| 스킬                         | 맡는 일                                                                |
|------------------------------|------------------------------------------------------------------------|
| `agentic-coding`             | 일하는 순서, 확인, 보고                                                |
| `principle-simplicity`       | 쉬운 낱말, 한 개념 한 낱말, 불필요한 분기와 주석 줄이기                |
| `principle-minimal-change`   | 요청이 지목한 범위만 고치기, 리팩터링과 동작 변경 분리                 |
| `principle-change-points`    | 고칠 곳을 한 곳으로 모으기, enum 분기의 빠짐 검사                      |
| `principle-data-flow`        | 경계 양쪽의 자료형 일치, 단일 원본과 파생값                            |
| `import-boundaries`          | 계층과 도메인의 import 경계, `src/app`과 `src/common`의 규칙           |
| `commit-convention`          | 커밋 메시지 형식, 커밋 단위, 커밋 전 검증                              |
| `commit-splitting`           | 섞인 변경과 이미 만든 커밋 이력을 역할별 커밋으로 쪼개기               |
| `markdown-style`             | Markdown 문서의 줄 길이와 줄바꿈, 목록, 링크, 표 형식, 스타일 변경 판정 |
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
