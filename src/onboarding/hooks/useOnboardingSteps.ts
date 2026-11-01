import { useState } from "react";
import { GUARDIAN_STEP, INTRO_SLIDES, headerFor, type IntroSlide } from "../lib/onboardingSlides";

export interface OnboardingSteps {
  step: number;
  header: IntroSlide;
  isIntroStep: boolean;
  goNextIntro: () => void;
  goBack: () => void;
  goToGuardianStep: () => void;
}

export function useOnboardingSteps(): OnboardingSteps {
  const [step, setStep] = useState(0);

  const header: IntroSlide = headerFor(step);
  const isIntroStep: boolean = step < INTRO_SLIDES.length;

  const goNextIntro = (): void => {
    setStep(step + 1);
  };

  const goBack = (): void => {
    if (step > 0) {
      setStep(step - 1);
    }
  };

  const goToGuardianStep = (): void => {
    setStep(GUARDIAN_STEP);
  };

  return { step, header, isIntroStep, goNextIntro, goBack, goToGuardianStep };
}
