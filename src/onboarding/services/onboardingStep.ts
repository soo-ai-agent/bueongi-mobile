import { GUARDIAN_SLIDE, INTRO_SLIDES, type IntroSlide } from "../lib/onboardingSlides";

const GUARDIAN_STEP_COUNT: number = 1;

export interface OnboardingStep {
  slide: IntroSlide;
  totalSteps: number;
  isIntroStep: boolean;
  canGoBack: boolean;
}

export function onboardingStepOf(step: number): OnboardingStep {
  const isIntroStep: boolean = step < INTRO_SLIDES.length;

  return {
    slide: isIntroStep ? INTRO_SLIDES[step] : GUARDIAN_SLIDE,
    totalSteps: INTRO_SLIDES.length + GUARDIAN_STEP_COUNT,
    isIntroStep,
    canGoBack: step > 0,
  };
}
