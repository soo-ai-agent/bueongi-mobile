import { useState } from "react";
import { GuardianListStatus, guardianNoticeOf } from "../enums/emergency";
import { hasGuardianRoom, MAX_GUARDIANS } from "../services/guardianRegistration";
import { useGuardianList, type GuardianList } from "./useGuardianList";
import { useGuardianForm, type GuardianForm } from "./useGuardianForm";
import { useGuardianRegistration, type GuardianRegistration } from "./useGuardianRegistration";
import { removeGuardianWithNotice } from "../services/guardianRemoval";
import type { Guardian } from "../types/emergency";

export interface Guardians extends GuardianForm {
  guardians: Guardian[];
  noticeText: string;
  listStatus: GuardianListStatus;
  isGuardianListEmpty: boolean;
  reloadGuardians: () => void;
  canAddGuardian: boolean;
  isAddFormOpen: boolean;
  openAddForm: () => void;
  closeAddForm: () => void;
  submitGuardian: () => Promise<void>;
  removeGuardianById: (guardianId: number) => Promise<void>;
}

export function useGuardians(): Guardians {
  const { guardians, listStatus, replaceGuardians, reloadGuardians }: GuardianList = useGuardianList();
  const isListLoaded: boolean = listStatus === GuardianListStatus.LOADED;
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
    noticeText: guardianNoticeOf(MAX_GUARDIANS),
    listStatus,
    isGuardianListEmpty: guardians.length === 0,
    reloadGuardians,
    canAddGuardian: isListLoaded && hasGuardianRoom(guardians.length),
    isAddFormOpen,
    openAddForm,
    closeAddForm,
    submitGuardian,
    removeGuardianById,
  };
}
