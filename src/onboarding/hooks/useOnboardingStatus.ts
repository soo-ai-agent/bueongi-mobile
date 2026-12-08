import { useEffect, useState } from "react";

import { hasSeenOnboarding } from "../api/onboardingStorage";
import { OnboardingStatus } from "../enums/onboardingStatus";

export interface OnboardingStatusState {
  onboardingStatus: OnboardingStatus;
  finishOnboarding: () => void;
}

function getOnboardingStatus(hasSeen: boolean): OnboardingStatus {
  if (hasSeen) {
    return OnboardingStatus.SEEN;
  }
  return OnboardingStatus.NOT_SEEN;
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
      const status: OnboardingStatus = getOnboardingStatus(hasSeen);
      setOnboardingStatus(status);
    });
  }, []);

  const finishOnboarding = (): void => {
    setOnboardingStatus(OnboardingStatus.SEEN);
  };

  return { onboardingStatus, finishOnboarding };
}
