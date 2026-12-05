import { useRef, type RefObject } from "react";
import { useGuardianRegistration, type GuardianRegistration } from "../../emergency/hooks/useGuardianRegistration";
import { markOnboardingSeen } from "../api/onboardingStorage";
import { useOnboardingSteps, type OnboardingSteps } from "./useOnboardingSteps";
import { useGuardianForm, type GuardianForm } from "../../emergency/hooks/useGuardianForm";

export interface Onboarding extends OnboardingSteps, GuardianForm {
  registerGuardian: () => Promise<void>;
  completeOnboarding: () => Promise<void>;
}

export function useOnboarding(onComplete: () => void): Onboarding {
  const steps: OnboardingSteps = useOnboardingSteps();
  const form: GuardianForm = useGuardianForm();

  const completeOnboarding = async (): Promise<void> => {
    await markOnboardingSeen();
    onComplete();
  };

  const registration: GuardianRegistration = useGuardianRegistration(completeOnboarding);
  const isRegistering: RefObject<boolean> = useRef<boolean>(false);

  const registerGuardian = async (): Promise<void> => {
    if (isRegistering.current) {
      return;
    }
    isRegistering.current = true;
    try {
      await registration.registerGuardian(form.guardianName, form.guardianPhone);
    } finally {
      isRegistering.current = false;
    }
  };

  return { ...steps, ...form, registerGuardian, completeOnboarding };
}
