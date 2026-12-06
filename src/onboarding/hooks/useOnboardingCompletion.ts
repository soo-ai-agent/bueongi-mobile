import { markOnboardingSeen } from "../api/onboardingStorage";

export interface OnboardingCompletion {
  completeOnboarding: () => Promise<void>;
}

export function useOnboardingCompletion(onComplete: () => void): OnboardingCompletion {
  const completeOnboarding = async (): Promise<void> => {
    await markOnboardingSeen();
    onComplete();
  };

  return { completeOnboarding };
}
