import { useEffect, useState } from "react";

import { hasSeenOnboarding } from "../api/onboardingStorage";
import { OnboardingStatus } from "../enums/onboardingStatus";

export function useOnboardingStatus(): OnboardingStatus {
  const [status, setStatus] = useState(OnboardingStatus.CHECKING);

  useEffect(() => {
    void hasSeenOnboarding()
      .catch(() => false)
      .then((hasSeen) => setStatus(hasSeen ? OnboardingStatus.SEEN : OnboardingStatus.NOT_SEEN));
  }, []);

  return status;
}
