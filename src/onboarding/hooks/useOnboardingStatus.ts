import { useEffect, useState } from "react";

import { hasSeenOnboarding } from "../api/onboardingStorage";
import { OnboardingStatus } from "../enums/onboardingStatus";

export interface OnboardingStatusState {
  onboardingStatus: OnboardingStatus;
  finishOnboarding: () => void;
}

export function useOnboardingStatus(): OnboardingStatusState {
  const [onboardingStatus, setOnboardingStatus] = useState<OnboardingStatus>(OnboardingStatus.CHECKING);

  useEffect(() => {
    void hasSeenOnboarding().then((hasSeen) => {
      setOnboardingStatus(hasSeen ? OnboardingStatus.SEEN : OnboardingStatus.NOT_SEEN);
    });
  }, []);

  const finishOnboarding = (): void => setOnboardingStatus(OnboardingStatus.SEEN);

  return { onboardingStatus, finishOnboarding };
}
