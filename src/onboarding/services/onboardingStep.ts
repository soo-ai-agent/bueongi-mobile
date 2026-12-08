import { INTRO_SLIDES, type IntroSlide } from "../lib/onboardingSlides";

export interface OnboardingStep {
  slide: IntroSlide;
  totalSteps: number;
  isLastStep: boolean;
  canGoBack: boolean;
}

export function getOnboardingStep(step: number): OnboardingStep {
  const totalSteps: number = INTRO_SLIDES.length;
  const lastStep: number = totalSteps - 1;

  return {
    slide: INTRO_SLIDES[step],
    totalSteps,
    isLastStep: step === lastStep,
    canGoBack: step > 0,
  };
}

export function getStepProgressLabel(step: number, totalSteps: number): string {
  return `${totalSteps}장 중 ${step + 1}장`;
}
