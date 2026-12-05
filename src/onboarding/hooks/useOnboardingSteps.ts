import { useState } from "react";
import { INTRO_SLIDES, slideFor } from "../lib/onboardingSlides";

export function useOnboardingSteps() {
  const [step, setStep] = useState(0);

  const slide = slideFor(step);
  const isIntroStep = step < INTRO_SLIDES.length;

  const goNextIntro = () => {
    setStep(step + 1);
  };

  const goBack = () => {
    if (step > 0) {
      setStep(step - 1);
    }
  };

  return { step, slide, isIntroStep, goNextIntro, goBack };
}
