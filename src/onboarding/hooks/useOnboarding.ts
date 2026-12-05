import { useGuardianRegistration } from "../../emergency/hooks/useGuardianRegistration";
import { markOnboardingSeen } from "../api/onboardingStorage";
import { useOnboardingSteps } from "./useOnboardingSteps";
import { useGuardianForm } from "../../emergency/hooks/useGuardianForm";

export function useOnboarding(onComplete: () => void) {
  const steps = useOnboardingSteps();
  const form = useGuardianForm();

  const completeOnboarding = async () => {
    await markOnboardingSeen();
    onComplete();
  };

  const registration = useGuardianRegistration(completeOnboarding);
  const registerGuardian = () => registration.registerGuardian(form.guardianName, form.guardianPhone);

  return { ...steps, ...form, registerGuardian, completeOnboarding };
}
