import { useState } from "react";
import { usePrimaryGuardian } from "../../emergency/hooks/usePrimaryGuardian";
import { usePhoneCall } from "../../emergency/hooks/usePhoneCall";
import type { PhoneCall } from "../../emergency/hooks/usePhoneCall";
import type { PrimaryGuardian } from "../../emergency/types/emergency";
import { EmergencyLabel } from "../enums/emergencySheet";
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
  const [isEmergencyOpen, setIsEmergencyOpen] = useState<boolean>(false);
  const [is112ConfirmOpen, setIs112ConfirmOpen] = useState<boolean>(false);

  const openEmergency = (): void => {
    setIs112ConfirmOpen(false);
    setIsEmergencyOpen(true);
  };

  const closeEmergency = (): void => {
    setIsEmergencyOpen(false);
    setIs112ConfirmOpen(false);
  };

  const open112Confirm = (): void => {
    setIs112ConfirmOpen(true);
  };

  const close112Confirm = (): void => {
    setIs112ConfirmOpen(false);
  };

  const handleCall112 = async (): Promise<void> => {
    setIs112ConfirmOpen(false);
    await callPhone(EMERGENCY_NUMBER);
  };

  const registerGuardian = (): void => {
    setIsEmergencyOpen(false);
    goToGuardians();
  };

  const guardianAction: GuardianAction = primaryGuardian.isRegistered
    ? {
      title: EmergencyLabel.CALL_GUARDIAN, description: primaryGuardian.guardian.name,
      onPress: (): void => void callPhone(primaryGuardian.guardian.phone)
    }
    : { title: EmergencyLabel.REGISTER_GUARDIAN, description: EmergencyLabel.NO_GUARDIAN, onPress: registerGuardian };

  return {
    guardianAction, isEmergencyOpen, openEmergency, closeEmergency, is112ConfirmOpen, open112Confirm,
    close112Confirm, handleCall112
  };
}
