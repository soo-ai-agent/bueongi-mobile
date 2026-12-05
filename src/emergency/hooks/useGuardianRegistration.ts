import { notify } from "../../common/lib/notify";
import { addGuardian, MAX_GUARDIANS } from "../api/guardianStorage";
import { AddGuardianResult, GuardianResultMessages, guardianLimitMessage } from "../enums/emergency";
import { validateGuardianInput } from "../lib/guardianValidation";
import type { Guardian } from "../types/emergency";

export function useGuardianRegistration(onRegistered: (guardians: Guardian[]) => void) {
  const registerGuardian = async (name: string, phone: string) => {
    const validation = validateGuardianInput(name, phone);
    if (!validation.isValid) {
      notify.info(validation.error);
      return;
    }
    const outcome = await addGuardian(validation.name, validation.phone);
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
