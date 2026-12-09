import { INTRODUCTION_SLIDES, type IntroductionSlide } from "../lib/onboardingSlides";

export interface OnboardingStep {
  slide: IntroductionSlide;
  totalSteps: number;
  isLastStep: boolean;
  canGoBack: boolean;
}

export function getOnboardingStep(step: number): OnboardingStep {
  const totalSteps: number = INTRODUCTION_SLIDES.length;
  const lastStep: number = totalSteps - 1;

  return {
    slide: INTRODUCTION_SLIDES[step],
    totalSteps,
    isLastStep: step === lastStep,
    canGoBack: step > 0,
  };
}

export function getStepProgressLabel(step: number, totalSteps: number): string {
  return `${totalSteps}장 중 ${step + 1}장`;
}
