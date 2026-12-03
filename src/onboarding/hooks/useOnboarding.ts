import type { IntroSlide } from "../lib/onboardingSlides";
import { useGuardianRegistration, type GuardianRegistration } from "../../emergency/hooks/useGuardianRegistration";
import { markOnboardingSeen } from "../api/onboardingStorage";
import { useOnboardingSteps, type OnboardingSteps } from "./useOnboardingSteps";
import { useGuardianForm, type GuardianForm } from "../../emergency/hooks/useGuardianForm";

interface OnboardingScreenState {
  step: number;
  header: IntroSlide;
  isIntroStep: boolean;
  guardianName: string;
  guardianPhone: string;
  changeGuardianName: (value: string) => void;
  changeGuardianPhone: (value: string) => void;
  goNextIntro: () => void;
  goBack: () => void;
  registerGuardian: () => Promise<void>;
  completeOnboarding: () => Promise<void>;
}

export function useOnboarding(onComplete: () => void): OnboardingScreenState {
  const steps: OnboardingSteps = useOnboardingSteps();
  const form: GuardianForm = useGuardianForm();

  const completeOnboarding = async (): Promise<void> => {
    await markOnboardingSeen();
    onComplete();
  };

  const guardian: GuardianRegistration = useGuardianRegistration(completeOnboarding);
  const registerGuardian = (): Promise<void> =>
    guardian.registerGuardian(form.guardianName, form.guardianPhone);

  return { ...steps, ...form, registerGuardian, completeOnboarding };
}
