import { notify } from "../../common/lib/notify";
import { addGuardian, MAX_GUARDIANS, type AddGuardianOutcome } from "../api/guardianStorage";
import { AddGuardianResult, GuardianResultMessages, guardianLimitMessage } from "../enums/emergency";
import { validateGuardianInput, type GuardianValidationResult } from "../lib/guardianValidation";
import type { Guardian } from "../types/emergency";

export interface GuardianRegistration {
  registerGuardian: (name: string, phone: string) => Promise<void>;
}

/** 보호자 등록 하나만 책임진다 — 검증, 저장, 한도·미저장 알림까지. 성공하면 갱신된 목록을 onRegistered 로 넘긴다. */
export function useGuardianRegistration(
  onRegistered: (guardians: Guardian[]) => void,
): GuardianRegistration {
  const registerGuardian = async (name: string, phone: string): Promise<void> => {
    const validation: GuardianValidationResult = validateGuardianInput(name, phone);
    if (!validation.isValid) {
      notify.info(validation.error);
      return;
    }
    const outcome: AddGuardianOutcome = await addGuardian(validation.name, validation.phone);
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
