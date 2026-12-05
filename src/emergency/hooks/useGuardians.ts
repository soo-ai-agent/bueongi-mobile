import { useState } from "react";
import { MAX_GUARDIANS } from "../api/guardianStorage";
import { useGuardianList } from "./useGuardianList";
import { useGuardianForm } from "./useGuardianForm";
import { useGuardianRegistration } from "./useGuardianRegistration";
import { useGuardianRemoval } from "./useGuardianRemoval";

export function useGuardians() {
  const { guardians, replaceGuardians } = useGuardianList();
  const [isAddFormOpen, setIsAddFormOpen] = useState(false);
  const form = useGuardianForm();

  const openAddForm = () => {
    setIsAddFormOpen(true);
  };

  const closeAddForm = () => {
    form.changeGuardianName("");
    form.changeGuardianPhone("");
    setIsAddFormOpen(false);
  };

  const registration = useGuardianRegistration((registered) => {
    replaceGuardians(registered);
    closeAddForm();
  });

  const submitGuardian = () => registration.registerGuardian(form.guardianName, form.guardianPhone);

  const { removeGuardianById } = useGuardianRemoval(replaceGuardians);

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
