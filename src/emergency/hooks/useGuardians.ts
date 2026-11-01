import { useState } from "react";
import { MAX_GUARDIANS } from "../api/guardianStorage";
import { useGuardianList, type GuardianList } from "./useGuardianList";
import { useGuardianForm, type GuardianForm } from "./useGuardianForm";
import { useGuardianRegistration, type GuardianRegistration } from "./useGuardianRegistration";
import { useGuardianRemoval, type GuardianRemoval } from "./useGuardianRemoval";
import type { Guardian } from "../types/emergency";

interface GuardianScreenState {
  guardians: Guardian[];
  maxGuardians: number;
  canAddGuardian: boolean;
  isAddFormOpen: boolean;
  name: string;
  phone: string;
  changeName: (value: string) => void;
  changePhone: (value: string) => void;
  openAddForm: () => void;
  cancelAddForm: () => void;
  submitGuardian: () => Promise<void>;
  removeGuardianById: (guardian: Guardian) => Promise<void>;
}

/** 보호자 화면의 조립 훅 — 목록·추가 폼·등록·삭제를 연결한다. 하위 훅끼리는 서로 모르고, 목록 갱신은 콜백으로 주입한다. */
export function useGuardians(): GuardianScreenState {
  const { guardians, replaceGuardians }: GuardianList = useGuardianList();
  const [isAddFormOpen, setIsAddFormOpen] = useState(false);
  const form: GuardianForm = useGuardianForm();

  const openAddForm = (): void => {
    setIsAddFormOpen(true);
  };

  const resetForm = (): void => {
    form.changeGuardianName("");
    form.changeGuardianPhone("");
    setIsAddFormOpen(false);
  };

  const registration: GuardianRegistration = useGuardianRegistration((registered) => {
    replaceGuardians(registered);
    resetForm();
  });

  const submitGuardian = (): Promise<void> =>
    registration.registerGuardian(form.guardianName, form.guardianPhone);

  const { removeGuardianById }: GuardianRemoval = useGuardianRemoval(replaceGuardians);

  return {
    guardians, maxGuardians: MAX_GUARDIANS, canAddGuardian: guardians.length < MAX_GUARDIANS,
    isAddFormOpen, name: form.guardianName, phone: form.guardianPhone,
    changeName: form.changeGuardianName, changePhone: form.changeGuardianPhone, openAddForm,
    cancelAddForm: resetForm, submitGuardian, removeGuardianById
  };
}
