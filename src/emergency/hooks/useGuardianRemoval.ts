import { GuardianResultMessages, RemoveGuardianResult } from "../enums/emergency";
import { notify } from "../../common/lib/notify";
import { removeGuardian } from "../api/guardianStorage";
import type { Guardian } from "../types/emergency";

export function useGuardianRemoval(onRemoved: (guardians: Guardian[]) => void) {
  const removeGuardianById = async (guardianId: number) => {
    const outcome = await removeGuardian(guardianId);
    onRemoved(outcome.guardians);
    if (outcome.result === RemoveGuardianResult.REMOVED_NOT_SAVED) {
      notify.info(GuardianResultMessages.REMOVE_NOT_SAVED);
    }
  };

  return { removeGuardianById };
}
