import { useCallback, useState } from "react";

import { hasSeenOnboarding } from "../api/onboardingStorage";

/** 온보딩 완료 확인 하나만 책임집니다. 저장값을 못 읽으면 미완료로 봅니다. */
export function useOnboardingStatus() {
  const [isComplete, setIsComplete] = useState<boolean>(false);

  const loadOnboardingStatus = useCallback(async (): Promise<void> => {
    setIsComplete(await hasSeenOnboarding().catch((): boolean => false));
  }, []);

  // 온보딩 화면이 저장(markOnboardingSeen)을 마친 뒤 부른다 — 상태가 뒤집히면 화면이 자동 전환된다.
  const completeOnboarding = useCallback((): void => {
    setIsComplete(true);
  }, []);

  return { isComplete, loadOnboardingStatus, completeOnboarding };
}
