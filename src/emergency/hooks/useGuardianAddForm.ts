import { useState } from "react";
import type { Guardian } from "../types/emergency";

export interface GuardianAddForm {
  isAddFormOpen: boolean;
  openAddForm: () => void;
  closeAddForm: () => void;
  finishAdding: (registered: Guardian[]) => void;
}

export function useGuardianAddForm(
  clearGuardianForm: () => void,
  onAdded: (registered: Guardian[]) => void
): GuardianAddForm {
  const [isAddFormOpen, setIsAddFormOpen] = useState<boolean>(false);

  const openAddForm = (): void => {
    setIsAddFormOpen(true);
  };

  const closeAddForm = (): void => {
    clearGuardianForm();
    setIsAddFormOpen(false);
  };

  const finishAdding = (registered: Guardian[]): void => {
    onAdded(registered);
    closeAddForm();
  };

  return { isAddFormOpen, openAddForm, closeAddForm, finishAdding };
}
