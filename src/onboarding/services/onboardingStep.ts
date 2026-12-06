import { INTRO_SLIDES, type IntroSlide } from "../lib/onboardingSlides";

export interface OnboardingStep {
  slide: IntroSlide;
  totalSteps: number;
  isLastStep: boolean;
  canGoBack: boolean;
}

export function onboardingStepOf(step: number): OnboardingStep {
  return {
    slide: INTRO_SLIDES[step],
    totalSteps: INTRO_SLIDES.length,
    isLastStep: step === INTRO_SLIDES.length - 1,
    canGoBack: step > 0,
  };
}

export function stepProgressLabelOf(step: number, totalSteps: number): string {
  return `${totalSteps}장 중 ${step + 1}장`;
}
