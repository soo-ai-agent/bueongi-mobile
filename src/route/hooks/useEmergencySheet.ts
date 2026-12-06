import { useState } from "react";
import { usePrimaryGuardian } from "../../emergency/hooks/usePrimaryGuardian";
import { usePhoneCall } from "../../emergency/hooks/usePhoneCall";
import type { PhoneCall } from "../../emergency/hooks/usePhoneCall";
import { PrimaryGuardianStatus } from "../../emergency/enums/emergency";
import type { PrimaryGuardian } from "../../emergency/types/emergency";
import { EmergencyLabel, EmergencyStep } from "../enums/emergencySheet";
import type { GuardianAction } from "../types/navigation";

const EMERGENCY_NUMBER: string = "112";

export interface EmergencySheetState {
  guardianAction: GuardianAction;
  isEmergencyOpen: boolean;
  openEmergency: () => void;
  closeEmergency: () => void;
  is112ConfirmOpen: boolean;
  open112Confirm: () => void;
  close112Confirm: () => void;
  handleCall112: () => Promise<void>;
}

export function useEmergencySheet(goToGuardians: () => void): EmergencySheetState {
  const primaryGuardian: PrimaryGuardian = usePrimaryGuardian();
  const { callPhone }: PhoneCall = usePhoneCall();
  const [step, setStep] = useState<EmergencyStep>(EmergencyStep.CLOSED);

  const openEmergency = (): void => setStep(EmergencyStep.SHEET);
  const closeEmergency = (): void => setStep(EmergencyStep.CLOSED);
  const open112Confirm = (): void => setStep(EmergencyStep.CONFIRM_112);
  const close112Confirm = (): void => setStep(EmergencyStep.SHEET);

  const handleCall112 = async (): Promise<void> => {
    setStep(EmergencyStep.SHEET);
    await callPhone(EMERGENCY_NUMBER);
  };

  const registerGuardian = (): void => {
    setStep(EmergencyStep.CLOSED);
    goToGuardians();
  };

  const guardianAction: GuardianAction = primaryGuardian.status === PrimaryGuardianStatus.REGISTERED
    ? {
      title: EmergencyLabel.CALL_GUARDIAN, description: primaryGuardian.guardian.name,
      onPress: (): void => void callPhone(primaryGuardian.guardian.phone)
    }
    : { title: EmergencyLabel.REGISTER_GUARDIAN, description: EmergencyLabel.NO_GUARDIAN, onPress: registerGuardian };

  return {
    guardianAction, isEmergencyOpen: step !== EmergencyStep.CLOSED, openEmergency, closeEmergency,
    is112ConfirmOpen: step === EmergencyStep.CONFIRM_112, open112Confirm, close112Confirm, handleCall112
  };
}
