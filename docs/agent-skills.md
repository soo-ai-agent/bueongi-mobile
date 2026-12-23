# 에이전트 스킬

이 문서는 에이전트가 이 저장소에서 함께 적용하는 스킬과 설치 방법을 설명합니다.

## 스킬 목록

에이전트가 이 저장소에서 코드를 쓰거나 고치거나 리뷰할 때 `.claude/skills`의 스킬을 함께 적용합니다. 스킬과
[코드 스타일](code-style.md), [구조](structure.md) 문서가 어긋나면 문서를 따릅니다.

| 스킬                              | 두는 곳      | 맡는 일                                                                |
|-----------------------------------|--------------|------------------------------------------------------------------------|
| `agentic-coding`                  | common       | 일하는 순서, 확인, 보고                                                |
| `commit-convention`               | common       | 커밋 메시지 형식, 커밋 단위, 커밋 전 검증                              |
| `commit-splitting`                | common       | 섞인 변경과 이미 만든 커밋 이력을 역할별 커밋으로 쪼개기               |
| `markdown-style`                  | common       | Markdown 문서 줄 길이와 줄바꿈, 목록, 링크, 표 형식, 스타일 변경 판정  |
| `principle-simplicity`            | typescript   | 쉬운 낱말, 한 개념 한 낱말, 불필요한 분기와 주석 줄이기                |
| `principle-minimal-change`        | typescript   | 요청이 지목한 범위만 고치기, 리팩터링과 동작 변경 분리                 |
| `principle-change-points`         | typescript   | 고칠 곳을 한 곳으로 모으기, enum 분기의 빠짐 검사                      |
| `principle-data-flow`             | typescript   | 경계 양쪽의 자료형 일치, 단일 원본과 파생값                            |
| `ts-types`                        | typescript   | 타입 선언: `unknown`, `type`/`interface`, enum, `Record`               |
| `ts-narrowing`                    | typescript   | 분기에서 타입 좁히기, 판별 유니온, `never` 검사                        |
| `ts-generics`                     | typescript   | 제네릭, 유틸리티 타입, 조건부 타입                                     |
| `ts-project`                      | typescript   | 타입 검사, tsconfig, 타입 파일 위치                                    |
| `frontend-fundamentals`           | react        | 변경하기 쉬운 코드의 4가지 기준(가독성, 예측 가능성, 응집도, 결합도)   |
| `review-react`                    | react        | React 리뷰: Rules of React, 리렌더링, 렌더링 성능                      |
| `ts-api`                          | react        | 서버 통신: `api.get`/`post`/`put`/`delete`, DTO, 오류 클래스           |
| `code-conventions`                | react-native | 여러 저장소가 함께 지키는 코드 스타일과 구조 관례                      |
| `layer-app-main`                  | react-native | 진입 파일과 전역 provider에 둘 것과 두지 않을 것                       |
| `layer-app-root`                  | react-native | 루트 컴포넌트 `App.tsx`에 둘 것과 다른 곳으로 보낼 것                  |
| `layer-app-router`                | react-native | 화면 스택 파일과 param list 타입에 둘 것과 두지 않을 것                |
| `layer-common-components`         | react-native | 공용 컴포넌트에 둘 것과 공용으로 내리는 기준                           |
| `layer-common-lib`                | react-native | HTTP 모듈, 기기 저장 모듈, 환경 값, 토큰, 공용 타입                    |
| `layer-domain-api`                | react-native | 도메인의 요청, 기기 저장, 판단과 변환, 타입에 둘 것과 import 방향      |
| `layer-domain-components`         | react-native | 도메인의 컴포넌트와 스타일 파일, 상태별 그리기, 접근성, 테스트         |
| `layer-domain-components-button`  | react-native | 버튼과 누르는 것의 역할과 이름, `onPress`에 넘길 것                    |
| `layer-domain-components-dialog`  | react-native | 확인 창과 시트의 열림 상태와 닫는 길, 알림 도구                        |
| `layer-domain-hooks`              | react-native | 도메인의 훅을 만드는 때, 이름, 돌려주는 값, 훅끼리 잇는 법             |
| `layer-domain-hooks-use-context`  | react-native | Context 를 만들기 전에 볼 것과 만들 때 지킬 것                         |
| `layer-domain-hooks-use-effect`   | react-native | `useEffect`, `useFocusEffect`를 쓰는 때, 정리 함수, 의존성 배열        |
| `layer-domain-hooks-use-memo`     | react-native | `useMemo`, `useCallback`을 쓰는 경우와 쓰지 않는 경우                  |
| `layer-domain-hooks-use-mutation` | react-native | 서버 데이터와 기기 저장을 바꾸는 훅, 진행 중 표시, 실패 알림           |
| `layer-domain-hooks-use-query`    | react-native | 조회 훅이 `useQuery` 결과를 그릴 값과 상태로 바꾸는 법                 |
| `layer-domain-hooks-use-reducer`  | react-native | 여러 사건이 한 상태를 바꿀 때 다음 상태를 만드는 순수 함수             |
| `layer-domain-hooks-use-ref`      | react-native | 그리는 데 쓰지 않는 값을 `useRef`에 두는 법                            |
| `layer-domain-hooks-use-state`    | react-native | 상태를 최소로 두는 원칙과 상태를 두는 자리                             |
| `layer-domain-screens`            | react-native | 도메인의 화면 파일과 그 옆 스타일 파일에 둘 것과 두지 않을 것          |
| `ts-react`                        | react-native | 컴포넌트와 훅의 타입, 상태 위치                                        |
| `import-boundaries`               | 이 저장소    | 계층과 도메인의 import 경계, `src/app`과 `src/common`의 규칙           |
| `vercel-react-native-skills`      | 외부         | React Native/Expo 성능과 UI 패턴: 목록, 애니메이션, 내비게이션, 렌더링 |
| `react-native-best-practices`     | 외부         | React Native 성능 최적화: FPS, TTI, 번들 크기, 메모리, 리렌더링        |
| `animations`                      | 외부         | React Native 애니메이션 패턴: Reanimated, Skia                         |

## 공유 스킬

"두는 곳"이 `common`, `typescript`, `react`, `react-native`인 스킬은 여러 저장소가 함께 쓰는
[agent-skills](https://github.com/soo-ai-agent/agent-skills) 저장소에 있습니다.

- 이 저장소는 agent-skills를 `.claude/agent-skills`에 서브모듈로 붙이고, `.claude/skills/<이름>` 링크로 읽습니다.
- 새로 클론한 뒤에는 서브모듈을 받아야 공유 스킬이 보입니다.

  ```bash
  git submodule update --init
  ```

- 공유 스킬은 agent-skills 저장소에서 고치고 푸시한 뒤, 이 저장소에서 서브모듈을 갱신해 커밋합니다.

  ```bash
  git submodule update --remote .claude/agent-skills
  ```

- 그룹에 스킬이 늘었으면 링크를 다시 만듭니다.

  ```bash
  .claude/agent-skills/apply.sh common typescript react react-native
  ```

- 이 저장소에만 해당하는 사실은 스킬이 아니라 [`CLAUDE.md`](../CLAUDE.md)에 적습니다.

## 외부 스킬

- `vercel-react-native-skills`는 아래 명령으로 설치한 뒤 `.agents/skills`에서 `.claude/skills`로 옮겼습니다. 설치한
  버전은 `skills-lock.json`에 기록됩니다. 다시 설치하거나 갱신하면 `.agents`가 다시 생기므로 같은 방법으로 옮깁니다.

  ```bash
  npx skills add https://github.com/vercel-labs/agent-skills --skill vercel-react-native-skills
  ```

- 이 스킬이 권하는 라이브러리(FlashList, expo-image, Reanimated 등)는 설치되어 있지 않으면 바로 도입하지 않습니다.
  의존성 추가는 먼저 사용자에게 묻습니다.
