/**
 * AdMob 네이티브 모듈의 **지연·가드 로더** — AdMob 을 쓰는 모든 코드의 단일 진입점.
 *
 * `react-native-google-mobile-ads` 는 `specs/modules/*.js` 최상위에서
 * `TurboModuleRegistry.getEnforcing(...)` 을 실행한다. getEnforcing 은 네이티브 모듈이
 * 등록돼 있지 않으면 즉시 throw 하고, 패키지 `index.js` 가 그 spec 들을 정적 재export 하므로
 * **`TestIds` 하나만 import 해도** 모듈 로드 시점에 앱이 죽는다.
 *
 * Expo Go 에는 이 서드파티 네이티브 모듈이 없다 → 정적 import 를 쓰면 시작하자마자 크래시한다.
 * 따라서 어떤 파일도 이 패키지를 정적 import 하지 않고, 여기서 한 번만 try/require 로 감싼다.
 * 미가용이면 null 을 돌려주고 호출부는 광고 없이 진행한다(사용자 흐름 비차단).
 *
 * 타입은 `import type` 으로 가져오면 컴파일 시 지워져 런타임 require 가 생기지 않으므로,
 * 호출부에서 타입 안전성은 그대로 유지된다.
 */
import Constants, { ExecutionEnvironment } from 'expo-constants';

export type AdMobModule = typeof import('react-native-google-mobile-ads');

/** undefined = 아직 시도 안 함, null = 미가용(Expo Go 등). */
let cached: AdMobModule | null | undefined;

/**
 * Expo Go 로 실행 중인가. Expo Go 는 Expo 가 미리 빌드해 배포하는 클라이언트라
 * 서드파티 네이티브 모듈이 들어 있지 않다 — require 를 시도할 필요조차 없다.
 */
function isExpoGo(): boolean {
  return Constants.executionEnvironment === ExecutionEnvironment.StoreClient;
}

/** AdMob 모듈을 반환한다. 네이티브 미가용이면 null(호출부는 광고를 건너뛴다). */
export function getAdMob(): AdMobModule | null {
  if (cached !== undefined) {
    return cached;
  }
  if (isExpoGo()) {
    // 시도 자체를 하지 않는다 — require 가 곧 throw 이므로 첫 방어선은 '건드리지 않기'다.
    cached = null;
    return cached;
  }
  try {
    cached = require('react-native-google-mobile-ads') as AdMobModule;
  } catch {
    // dev build 인데도 네이티브가 빠진 경우 등 — 광고 없이 동작한다.
    cached = null;
  }
  return cached;
}
