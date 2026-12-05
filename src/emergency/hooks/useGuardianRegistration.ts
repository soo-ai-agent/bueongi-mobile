import { notify } from "../../common/lib/notify";
import { AddGuardianResult, GuardianResultMessages } from "../enums/emergency";
import { guardianLimitMessage } from "../lib/guardianLimitMessage";
import { addGuardian, MAX_GUARDIANS, type AddGuardianOutcome } from "../services/guardianRegistration";
import { validateGuardianInput, type GuardianValidationResult } from "../lib/guardianValidation";
import type { Guardian } from "../types/emergency";

export interface GuardianRegistration {
  registerGuardian: (name: string, phone: string) => Promise<void>;
}

export function useGuardianRegistration(onRegistered: (guardians: Guardian[]) => void): GuardianRegistration {
  const registerGuardian = async (name: string, phone: string): Promise<void> => {
    const validation: GuardianValidationResult = validateGuardianInput(name, phone);
    if (!validation.isValid) {
      notify.info(validation.error);
      return;
    }
    const outcome: AddGuardianOutcome = await addGuardian(validation.name, validation.phone);
    if (outcome.result === AddGuardianResult.LIST_UNREADABLE) {
      notify.info(GuardianResultMessages.LIST_UNREADABLE);
      return;
    }
    if (outcome.result === AddGuardianResult.LIMIT_EXCEEDED) {
      notify.info(guardianLimitMessage(MAX_GUARDIANS));
      return;
    }
    if (outcome.result === AddGuardianResult.ADDED_NOT_SAVED) {
      notify.info(GuardianResultMessages.REGISTER_NOT_SAVED);
    }
    onRegistered(outcome.guardians);
  };

  return { registerGuardian };
}
