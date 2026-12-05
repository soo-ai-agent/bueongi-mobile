import { useEffect, useState } from "react";

import { hasSeenOnboarding } from "../api/onboardingStorage";
import { OnboardingStatus } from "../enums/onboardingStatus";

export function useOnboardingStatus() {
  const [onboardingStatus, setOnboardingStatus] = useState(OnboardingStatus.CHECKING);

  useEffect(() => {
    void hasSeenOnboarding()
      .catch(() => false)
      .then((hasSeen) => setOnboardingStatus(hasSeen ? OnboardingStatus.SEEN : OnboardingStatus.NOT_SEEN));
  }, []);

  const markOnboardingSeen = () => setOnboardingStatus(OnboardingStatus.SEEN);

  return { onboardingStatus, markOnboardingSeen };
}
