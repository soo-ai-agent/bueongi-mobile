import { useState } from "react";
import * as Location from "expo-location";
import { PermissionStatus } from "../enums/onboarding";
import { GUARDIAN_STEP, infoSlides, headerFor, type InfoSlide } from "../lib/onboardingSlides";
import { useGuardianRegistration, type GuardianRegistration } from "../../emergency/hooks/useGuardianRegistration";
import { markOnboardingSeen } from "../api/onboardingStorage";

export interface OnboardingScreenState {
  step: number;
  header: InfoSlide;
  isInfoStep: boolean;
  permStatus: PermissionStatus;
  isPermissionAnswered: boolean;
  guardianName: string;
  guardianPhone: string;
  changeGuardianName: (value: string) => void;
  changeGuardianPhone: (value: string) => void;
  goNextInfo: () => void;
  goBack: () => void;
  goToGuardianStep: () => void;
  requestPermission: () => Promise<void>;
  registerGuardian: () => Promise<void>;
  completeOnboarding: () => Promise<void>;
}

export function useOnboarding(onComplete: () => void): OnboardingScreenState {
  const [step, setStep] = useState(0);
  const [permStatus, setPermStatus] = useState<PermissionStatus>(PermissionStatus.IDLE);
  const [guardianName, setGuardianName] = useState("");
  const [guardianPhone, setGuardianPhone] = useState("");

  const changeGuardianName = (value: string): void => {
    setGuardianName(value);
  };

  const changeGuardianPhone = (value: string): void => {
    setGuardianPhone(value);
  };

  const goToGuardianStep = (): void => {
    setStep(GUARDIAN_STEP);
  };

  const header: InfoSlide = headerFor(step);
  const isInfoStep: boolean = step < infoSlides.length;
  const isPermissionAnswered: boolean =
    permStatus === PermissionStatus.GRANTED || permStatus === PermissionStatus.DENIED;
  const goNextInfo = (): void => {
    setStep(step + 1);
  };
  const goBack = (): void => {
    if (step > 0) {
      setStep(step - 1);
    }
  };
  const requestPermission = async () => {
    setPermStatus(PermissionStatus.REQUESTING);
    try {
      const result: Location.LocationPermissionResponse =
        await Location.requestForegroundPermissionsAsync();
      if (result.status === Location.PermissionStatus.GRANTED) {
        setPermStatus(PermissionStatus.GRANTED);
      } else {
        setPermStatus(PermissionStatus.DENIED);
      }
    } catch {
      setPermStatus(PermissionStatus.DENIED);
    }
  };

  const completeOnboarding = async (): Promise<void> => {
    await markOnboardingSeen();
    onComplete();
  };

  const guardian: GuardianRegistration = useGuardianRegistration(completeOnboarding);
  const registerGuardian = (): Promise<void> => guardian.registerGuardian(guardianName, guardianPhone);

  return {
    step, header, isInfoStep, permStatus, isPermissionAnswered, guardianName, guardianPhone, changeGuardianName,
    changeGuardianPhone, goNextInfo, goBack, goToGuardianStep, requestPermission, registerGuardian,
    completeOnboarding
  };
}
