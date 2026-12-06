import { useRef } from "react";
import type { RefObject } from "react";
import { notify } from "../../common/lib/notify";
import { AddGuardianResult, GuardianResultMessages } from "../enums/emergency";
import { guardianLimitMessage } from "../lib/guardianLimitMessage";
import { addGuardian, MAX_GUARDIANS, type AddGuardianOutcome } from "../services/guardianRegistration";
import { validateGuardianInput, type GuardianValidationResult } from "../lib/guardianValidation";
import type { Guardian } from "../types/emergency";
import { notifyGuardianListUnreadable } from "../lib/guardianNotice";

export interface GuardianRegistration {
  registerGuardian: (name: string, phone: string) => Promise<void>;
}

export function useGuardianRegistration(onRegistered: (guardians: Guardian[]) => void): GuardianRegistration {
  const isSubmittingRef: RefObject<boolean> = useRef<boolean>(false);

  const submit = async (name: string, phone: string): Promise<void> => {
    const validation: GuardianValidationResult = validateGuardianInput(name, phone);
    if (!validation.isValid) {
      notify.info(validation.error);
      return;
    }
    const outcome: AddGuardianOutcome = await addGuardian(validation.name, validation.phone);
    switch (outcome.result) {
      case AddGuardianResult.LIST_UNREADABLE:
        notifyGuardianListUnreadable();
        return;
      case AddGuardianResult.LIMIT_EXCEEDED:
        notify.info(guardianLimitMessage(MAX_GUARDIANS));
        return;
      case AddGuardianResult.ADDED_NOT_SAVED:
        notify.info(GuardianResultMessages.REGISTER_NOT_SAVED);
        onRegistered(outcome.guardians);
        return;
      case AddGuardianResult.ADDED:
        onRegistered(outcome.guardians);
        return;
      default: {
        const unhandled: never = outcome;
        return unhandled;
      }
    }
  };

  const registerGuardian = async (name: string, phone: string): Promise<void> => {
    if (isSubmittingRef.current) {
      return;
    }
    isSubmittingRef.current = true;
    try {
      await submit(name, phone);
    } finally {
      isSubmittingRef.current = false;
    }
  };

  return { registerGuardian };
}
