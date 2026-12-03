import { useEffect, useState } from "react";

import { hasSeenOnboarding } from "../api/onboardingStorage";

export function useOnboardingStatus(): boolean | null {
  const [isComplete, setIsComplete] = useState<boolean | null>(null);

  useEffect(() => {
    void hasSeenOnboarding()
      .catch((): boolean => false)
      .then(setIsComplete);
  }, []);

  return isComplete;
}
