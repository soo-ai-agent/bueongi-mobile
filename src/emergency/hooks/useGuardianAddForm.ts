import { useRef, useState } from "react";
import type { RefObject } from "react";
import type { Guardian } from "../types/emergency";

const CLOSED_FORM: number = 0;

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
  const [openFormNumber, setOpenFormNumber] = useState<number>(CLOSED_FORM);
  const lastFormNumberRef: RefObject<number> = useRef<number>(CLOSED_FORM);
  const openFormNumberRef: RefObject<number> = useRef<number>(CLOSED_FORM);

  const openAddForm = (): void => {
    lastFormNumberRef.current += 1;
    openFormNumberRef.current = lastFormNumberRef.current;
    setOpenFormNumber(lastFormNumberRef.current);
  };

  const closeAddForm = (): void => {
    clearGuardianForm();
    openFormNumberRef.current = CLOSED_FORM;
    setOpenFormNumber(CLOSED_FORM);
  };

  const finishAdding = (registered: Guardian[]): void => {
    onAdded(registered);
    if (openFormNumberRef.current === openFormNumber) {
      closeAddForm();
    }
  };

  return { isAddFormOpen: openFormNumber !== CLOSED_FORM, openAddForm, closeAddForm, finishAdding };
}
