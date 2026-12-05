import { useState } from "react";
import { usePrimaryGuardian } from "../../emergency/hooks/usePrimaryGuardian";
import { usePhoneCall } from "../../emergency/hooks/usePhoneCall";
import type { PhoneCall } from "../../emergency/hooks/usePhoneCall";
import type { PrimaryGuardian } from "../../emergency/types/emergency";

const EMERGENCY_NUMBER: string = "112";

export interface EmergencySheetState {
  primaryGuardian: PrimaryGuardian;
  isEmergencyOpen: boolean;
  openEmergency: () => void;
  closeEmergency: () => void;
  is112ConfirmOpen: boolean;
  open112Confirm: () => void;
  close112Confirm: () => void;
  handleCall112: () => Promise<void>;
  handleCallGuardian: () => Promise<void>;
  handleRegisterGuardian: () => void;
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

  const handleCallGuardian = async (): Promise<void> => {
    if (!primaryGuardian.isRegistered) {
      return;
    }
    await callPhone(primaryGuardian.guardian.phone);
  };

  const handleRegisterGuardian = (): void => {
    setIsEmergencyOpen(false);
    goToGuardians();
  };

  return {
    primaryGuardian, isEmergencyOpen, openEmergency, closeEmergency, is112ConfirmOpen, open112Confirm,
    close112Confirm, handleCall112, handleCallGuardian, handleRegisterGuardian
  };
}
