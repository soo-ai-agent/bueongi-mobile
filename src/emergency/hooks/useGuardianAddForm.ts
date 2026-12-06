import { useState } from "react";

export interface GuardianAddForm {
  isAddFormOpen: boolean;
  openAddForm: () => void;
  closeAddForm: () => void;
}

export function useGuardianAddForm(clearGuardianForm: () => void): GuardianAddForm {
  const [isAddFormOpen, setIsAddFormOpen] = useState<boolean>(false);

  const openAddForm = (): void => {
    setIsAddFormOpen(true);
  };

  const closeAddForm = (): void => {
    clearGuardianForm();
    setIsAddFormOpen(false);
  };

  return { isAddFormOpen, openAddForm, closeAddForm };
}
