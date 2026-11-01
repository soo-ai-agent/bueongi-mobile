import { PermissionStatus } from "../enums/onboarding";
import type { IntroSlide } from "../lib/onboardingSlides";
import { useGuardianRegistration, type GuardianRegistration } from "../../emergency/hooks/useGuardianRegistration";
import { markOnboardingSeen } from "../api/onboardingStorage";
import { useOnboardingSteps, type OnboardingSteps } from "./useOnboardingSteps";
import { useLocationPermission, type LocationPermission } from "./useLocationPermission";
import { useGuardianForm, type GuardianForm } from "../../emergency/hooks/useGuardianForm";

interface OnboardingScreenState {
  step: number;
  header: IntroSlide;
  isIntroStep: boolean;
  permissionStatus: PermissionStatus;
  isPermissionAnswered: boolean;
  guardianName: string;
  guardianPhone: string;
  changeGuardianName: (value: string) => void;
  changeGuardianPhone: (value: string) => void;
  goNextIntro: () => void;
  goBack: () => void;
  goToGuardianStep: () => void;
  requestPermission: () => Promise<void>;
  registerGuardian: () => Promise<void>;
  completeOnboarding: () => Promise<void>;
}

export function useOnboarding(onComplete: () => void): OnboardingScreenState {
  const steps: OnboardingSteps = useOnboardingSteps();
  const permission: LocationPermission = useLocationPermission();
  const form: GuardianForm = useGuardianForm();

  const completeOnboarding = async (): Promise<void> => {
    await markOnboardingSeen();
    onComplete();
  };

  const guardian: GuardianRegistration = useGuardianRegistration(completeOnboarding);
  const registerGuardian = (): Promise<void> =>
    guardian.registerGuardian(form.guardianName, form.guardianPhone);

  return { ...steps, ...permission, ...form, registerGuardian, completeOnboarding };
}
