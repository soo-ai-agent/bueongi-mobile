import { useState } from "react";
import * as Location from "expo-location";
import { ContactResultMessages, guardianLimitMessage } from "../../enums/common/messages";
import { PermissionStatus } from "../../enums/onboarding/onboarding";
import { validateContactInput } from "../../lib/emergency/contactValidation";
import { notify } from "../../lib/common/notify";
import {
  GUARDIAN_STEP,
  PERMISSION_STEP,
  infoSlides,
  headerFor,
  type InfoSlide,
} from "../../screens/onboarding/onboarding/onboarding/onboardingSlides";
import { addContact, MAX_CONTACTS } from "../../lib/common/storage";
import { AddContactResult } from "../../enums/common/store";

export interface OnboardingScreenState {
  step: number;
  header: InfoSlide;
  isInfoStep: boolean;
  permStatus: PermissionStatus;
  guardianName: string;
  guardianPhone: string;
  changeGuardianName: (value: string) => void;
  changeGuardianPhone: (value: string) => void;
  goNextInfo: () => void;
  goBack: () => void;
  goToGuardianStep: () => void;
  requestPermission: () => Promise<void>;
  registerGuardian: () => Promise<void>;
}

export function useOnboarding(onComplete: () => void): OnboardingScreenState {
  const [step, setStep] = useState(0);
  const [permStatus, setPermStatus] = useState<PermissionStatus>(
    PermissionStatus.IDLE,
  );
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
  const isInfoStep = step <= infoSlides.length - 1;
  const handleInfoNext = () => {
    if (step < infoSlides.length - 1) {
      setStep(step + 1);
      return;
    }
    setStep(PERMISSION_STEP);
  };
  const handleBack = () => {
    if (step === 0) {
      return;
    }
    if (step === GUARDIAN_STEP) {
      setStep(PERMISSION_STEP);
      return;
    }
    if (step === PERMISSION_STEP) {
      setStep(infoSlides.length - 1);
      return;
    }
    setStep(step - 1);
  };
  const requestPermission = async () => {
    setPermStatus(PermissionStatus.REQUESTING);
    try {
      const result: Location.LocationPermissionResponse =
        await Location.requestForegroundPermissionsAsync();
      setPermStatus(
        result.status === Location.PermissionStatus.GRANTED
          ? PermissionStatus.GRANTED
          : PermissionStatus.DENIED,
      );
    } catch {
      setPermStatus(PermissionStatus.DENIED);
    }
  };

  const handleRegisterGuardian = async () => {
    const valid = validateContactInput(guardianName, guardianPhone);
    if (!valid.ok) {
      notify.info(valid.error);
      return;
    }
    const result = await addContact(valid.name, valid.phone);
    if (result.result === AddContactResult.LIMIT_EXCEEDED) {
      notify.info(guardianLimitMessage(MAX_CONTACTS));
      return;
    }
    if (result.result === AddContactResult.ADDED_NOT_PERSISTED) {
      notify.info(ContactResultMessages.GUARDIAN_ADD_NOT_PERSISTED);
    }
    onComplete();
  };


  return {
    step,
    header,
    isInfoStep,
    permStatus,
    guardianName,
    guardianPhone,
    changeGuardianName,
    changeGuardianPhone,
    goNextInfo: handleInfoNext,
    goBack: handleBack,
    goToGuardianStep,
    requestPermission,
    registerGuardian: handleRegisterGuardian,
  };
}
