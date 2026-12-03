import { useEffect, useState } from "react";

import { hasSeenOnboarding } from "../api/onboardingStorage";

/** 온보딩 완료 여부를 한 번 읽습니다. 읽기 전에는 null, 저장값을 못 읽으면 미완료로 봅니다. */
export function useOnboardingStatus(): boolean | null {
  const [isComplete, setIsComplete] = useState<boolean | null>(null);

  useEffect(() => {
    void hasSeenOnboarding()
      .catch((): boolean => false)
      .then(setIsComplete);
  }, []);

  return isComplete;
}
