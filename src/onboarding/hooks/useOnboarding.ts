import { useState } from "react";
import { useGuardianForm, type GuardianForm } from "../../emergency/hooks/useGuardianForm";
import { useGuardianRegistration, type GuardianRegistration } from "../../emergency/hooks/useGuardianRegistration";
import { markOnboardingSeen } from "../api/onboardingStorage";
import { useOnboardingSteps, type OnboardingSteps } from "./useOnboardingSteps";

export interface Onboarding extends OnboardingSteps, GuardianForm {
  isRegistering: boolean;
  registerGuardian: () => Promise<void>;
  completeOnboarding: () => Promise<void>;
}

export function useOnboarding(onComplete: () => void): Onboarding {
  const steps: OnboardingSteps = useOnboardingSteps();
  const form: GuardianForm = useGuardianForm();
  const [isRegistering, setIsRegistering] = useState<boolean>(false);

  const completeOnboarding = async (): Promise<void> => {
    await markOnboardingSeen();
    onComplete();
  };

  const registration: GuardianRegistration = useGuardianRegistration(completeOnboarding);

  const registerGuardian = async (): Promise<void> => {
    setIsRegistering(true);
    try {
      await registration.registerGuardian(form.guardianName, form.guardianPhone);
    } finally {
      setIsRegistering(false);
    }
  };

  return { ...steps, ...form, isRegistering, registerGuardian, completeOnboarding };
}
