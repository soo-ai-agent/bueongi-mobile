import { INTRO_SLIDES, slideFor, type IntroSlide } from "../lib/onboardingSlides";

export interface OnboardingStep {
  slide: IntroSlide;
  isIntroStep: boolean;
  canGoBack: boolean;
  hasPoints: boolean;
}

export function onboardingStepOf(step: number): OnboardingStep {
  const slide: IntroSlide = slideFor(step);

  return {
    slide,
    isIntroStep: step < INTRO_SLIDES.length,
    canGoBack: step > 0,
    hasPoints: slide.points.length > 0,
  };
}
