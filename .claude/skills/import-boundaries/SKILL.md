---
paths:
  - "**/*.ts"
  - "**/*.tsx"
name: import-boundaries
description: >-
  층과 도메인의 import 경계. 도메인 안에서는 한 방향으로만 가져오고, 다른 도메인은 같은 층이나 types/enums 로만
  가져오며, src/app 은 화면만 조립하고, src/common 은 도메인을 모른다. 파일을 새로 만들거나 옮기거나, import 를
  더하거나, 훅/서비스/화면을 어디에 둘지 정하거나 리뷰할 때 사용한다. "의존 방향", "경계", "넘나든다", "다른
  도메인의 훅", "Router 에서 훅", "어디에 둘까" 요청에도 사용한다.
---

# import 경계

> 함께 보는 스킬: **frontend-fundamentals** - 응집도와 결합도, **ts-project** - 타입 파일 위치,
> **principle-change-points** - 고칠 곳을 한 곳으로 모으기
>
> **`docs/structure.md` 가 앞선다.** 이 스킬과 문서가 어긋나면 문서를 따른다.

경계는 "이 파일이 무엇을 알아도 되는가"다. 조립하는 코드가 도메인의 속을 알기 시작하면, 그 도메인을 고칠 때마다
조립하는 코드도 함께 고쳐야 한다.

규칙은 넷이다. 넷 모두 `__tests__/common/lib/importBoundaries.test.ts` 가 검사한다. 예외 목록은 두지 않는다.

## 1. 도메인 안에서는 아래로만 가져온다

```text
screens -> components -> hooks -> services -> api -> lib -> types, enums
```

- 위 층은 아래 층을 가져온다. 같은 층끼리도 가져온다. 아래 층은 위 층을 가져오지 않는다.
- 층을 건너뛰어 아래로 가는 것은 된다(`screens -> services`, `hooks -> lib`).
- `types` 와 `enums` 는 모든 층이 가져온다. 둘은 서로만 가져오고 다른 층을 가져오지 않는다.

## 2. 다른 도메인은 같은 층이나 types/enums 로만 가져온다

- 같은 층끼리는 된다(`home/services -> place/services`, `onboarding/screens -> legal/screens`).
- 다른 도메인의 `types`, `enums` 는 어느 층에서나 된다.
- 화면(`screens`)은 다른 도메인의 `components` 와 `hooks` 도 쓴다. 훅은 다른 훅을 부르지 않으므로, 다른 도메인의
  훅은 화면이 불러 결과를 인자로 넘긴다.
- 그 밖에는 안 된다. 화면이나 컴포넌트, 훅이 다른 도메인의 `services`, `api`, `lib` 를 직접 가져오지 않는다.

## 3. `src/app` 은 화면만 조립한다

- `src/app` 은 도메인의 `screens` 와 `types`, `enums`, 그리고 `src/common` 만 가져온다.
- 도메인의 훅, 서비스, 저장소를 부르지 않는다. 도메인의 상태는 그 도메인의 화면이 가진다.
- `src/app` 에 둘 수 있는 상태는 어느 도메인에도 속하지 않는 것(시작 준비가 끝났는지)뿐이다.

## 4. `src/common` 은 도메인을 가져오지 않는다

- `src/common` 은 `src/common` 과 바깥 라이브러리만 가져온다.
- 도메인과 `src/app` 은 `src/common` 의 어느 층이든 가져온다.

## 어길 것 같을 때

| 상황                                            | 고치는 방법                                                 |
|-------------------------------------------------|-------------------------------------------------------------|
| `src/app` 에서 도메인 훅이 필요하다             | 그 도메인의 `screens` 에 컴포넌트를 두고 거기서 부른다      |
| 화면이 다른 도메인의 서비스가 필요하다          | 자기 도메인의 `services` 에 함수를 두고 거기서 부른다       |
| 다른 도메인의 판단 결과가 필요하다              | 그 도메인의 훅이 값을 함께 돌려주게 한다                    |
| 두 도메인이 같은 순수 도구를 쓴다               | 도구와 그 타입을 `src/common` 으로 옮긴다                   |
| `src/common` 이 도메인의 값을 알아야 한다       | 값을 인자로 받아, 도메인이 `src/common` 을 부르게 한다      |

고치기 전에 "그 일이 원래 누구 일인가"를 먼저 정한다. import 경로만 돌려 막는 통과용 파일(다시 내보내기만 하는
파일)은 만들지 않는다.

## 예: Router 가 온보딩 훅을 불렀다

나쁜 예. 조립하는 `Router` 가 온보딩의 훅과 단계 enum 을 알고, 온보딩 화면에 넘길 값을 직접 만든다. 온보딩
단계가 하나 늘면 `src/app` 을 고쳐야 한다.

```tsx
// src/app/Router.tsx
import { useEntryFlow } from "../onboarding/hooks/useEntryFlow";

export function Router(start: EntryFlowStart): ReactElement {
  const { entryStep, finishConsent }: EntryFlow = useEntryFlow(start);
  // entryStep 에 따라 온보딩 화면이나 본 화면을 등록한다
}
```

좋은 예. 온보딩의 화면 층이 자기 훅을 부르고, 끝나면 넘겨받은 `children` 을 그린다. `src/app` 은 화면을 감싸
놓기만 한다.

```tsx
// src/onboarding/screens/OnboardingGate.tsx
export function OnboardingGate({ isStartupDone, shouldAskLocation, fallback, children }: Props): ReactElement {
  const consentStatus: ConsentStatus = useConsentStatus();
  // 확인 중이면 fallback, 단계가 남았으면 온보딩 화면, 끝났으면 children
}

// src/app/StartupFlow.tsx
<OnboardingGate isStartupDone={isStartupDone} shouldAskLocation={shouldAskLocation} fallback={splash}>
  <Router />
</OnboardingGate>
```

## 검사

- `__tests__/common/lib/importBoundaries.test.ts` 가 `src` 의 모든 상대 경로 import 를 읽어 위 네 규칙을 검사한다.
  어긴 파일과 import 를 실패 메시지에 보여 준다.
- 검사는 import 만 본다. "훅이 다른 훅을 부르지 않는다", "화면은 그리기만 한다"처럼 호출을 봐야 하는 규칙은
  [코드 스타일](../../../docs/code-style.md)을 보고 사람이 확인한다.
- 검사가 실패하면 예외를 더하지 말고 위 표대로 코드를 고친다.
