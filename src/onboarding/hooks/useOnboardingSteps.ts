import { useState } from "react";
import { INTRO_SLIDES, OWL_EMOJI, slideFor, type IntroSlide } from "../lib/onboardingSlides";

export interface OnboardingSteps {
  step: number;
  slide: IntroSlide;
  isIntroStep: boolean;
  shouldShowOwlImage: boolean;
  goNextIntro: () => void;
  goBack: () => void;
}

export function useOnboardingSteps(): OnboardingSteps {
  const [step, setStep] = useState<number>(0);

  const slide: IntroSlide = slideFor(step);
  const isIntroStep: boolean = step < INTRO_SLIDES.length;
  const shouldShowOwlImage: boolean = slide.emoji === OWL_EMOJI;

  const goNextIntro = (): void => {
    setStep(step + 1);
  };

  const goBack = (): void => {
    if (step > 0) {
      setStep(step - 1);
    }
  };

  return { step, slide, isIntroStep, shouldShowOwlImage, goNextIntro, goBack };
}
