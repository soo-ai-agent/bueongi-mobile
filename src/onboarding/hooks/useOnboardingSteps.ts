import { useState } from "react";
import { onboardingStepOf, type OnboardingStep } from "../services/onboardingStep";

export interface OnboardingSteps extends OnboardingStep {
  step: number;
  goNextIntro: () => void;
  goBack: () => void;
}

export function useOnboardingSteps(): OnboardingSteps {
  const [step, setStep] = useState<number>(0);
  const current: OnboardingStep = onboardingStepOf(step);

  const goNextIntro = (): void => {
    setStep(step + 1);
  };

  const goBack = (): void => {
    if (current.canGoBack) {
      setStep(step - 1);
    }
  };

  return { step, ...current, goNextIntro, goBack };
}
