import { useEffect, useState } from "react";

import { hasSeenOnboarding } from "../api/onboardingStorage";
import { OnboardingStatus } from "../enums/onboardingStatus";

export interface OnboardingStatusState {
  onboardingStatus: OnboardingStatus;
  finishOnboarding: () => void;
}

/**
 * 온보딩을 이미 봤는지 저장소에서 읽습니다.
 *
 * @returns 온보딩 상태와 완료 처리 함수
 */
export function useOnboardingStatus(): OnboardingStatusState {
  const [onboardingStatus, setOnboardingStatus] = useState<OnboardingStatus>(OnboardingStatus.CHECKING);

  useEffect(() => {
    void hasSeenOnboarding().then((hasSeen: boolean) => {
      setOnboardingStatus(hasSeen ? OnboardingStatus.SEEN : OnboardingStatus.NOT_SEEN);
    });
  }, []);

  const finishOnboarding = (): void => {
    setOnboardingStatus(OnboardingStatus.SEEN);
  };

  return { onboardingStatus, finishOnboarding };
}
