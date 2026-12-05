import { useState } from "react";
import { MAX_GUARDIANS } from "../services/guardianRegistration";
import { useGuardianList, type GuardianList } from "./useGuardianList";
import { useGuardianForm, type GuardianForm } from "./useGuardianForm";
import { useGuardianRegistration, type GuardianRegistration } from "./useGuardianRegistration";
import { removeGuardianWithNotice } from "../services/guardianRemoval";
import type { Guardian } from "../types/emergency";

export interface Guardians extends GuardianForm {
  guardians: Guardian[];
  maxGuardians: number;
  canAddGuardian: boolean;
  isAddFormOpen: boolean;
  openAddForm: () => void;
  closeAddForm: () => void;
  submitGuardian: () => Promise<void>;
  removeGuardianById: (guardianId: number) => Promise<void>;
}

export function useGuardians(): Guardians {
  const { guardians, replaceGuardians }: GuardianList = useGuardianList();
  const [isAddFormOpen, setIsAddFormOpen] = useState<boolean>(false);
  const form: GuardianForm = useGuardianForm();

  const openAddForm = (): void => {
    setIsAddFormOpen(true);
  };

  const closeAddForm = (): void => {
    form.changeGuardianName("");
    form.changeGuardianPhone("");
    setIsAddFormOpen(false);
  };

  const registration: GuardianRegistration = useGuardianRegistration((registered) => {
    replaceGuardians(registered);
    closeAddForm();
  });

  const submitGuardian = (): Promise<void> => registration.registerGuardian(form.guardianName, form.guardianPhone);

  const removeGuardianById = (guardianId: number): Promise<void> =>
    removeGuardianWithNotice(guardianId, replaceGuardians);

  return {
    ...form,
    guardians,
    maxGuardians: MAX_GUARDIANS,
    canAddGuardian: guardians.length < MAX_GUARDIANS,
    isAddFormOpen,
    openAddForm,
    closeAddForm,
    submitGuardian,
    removeGuardianById,
  };
}
