import { GuardianResultMessages, RemoveGuardianResult } from "../enums/emergency";
import { notify } from "../../common/lib/notify";
import { removeGuardian, type RemoveGuardianOutcome } from "../api/guardianStorage";
import type { Guardian } from "../types/emergency";

export interface GuardianRemoval {
  removeGuardianById: (guardianId: number) => Promise<void>;
}

export function useGuardianRemoval(onRemoved: (guardians: Guardian[]) => void): GuardianRemoval {
  const removeGuardianById = async (guardianId: number): Promise<void> => {
    const outcome: RemoveGuardianOutcome = await removeGuardian(guardianId);
    onRemoved(outcome.guardians);
    if (outcome.result === RemoveGuardianResult.REMOVED_NOT_SAVED) {
      notify.info(GuardianResultMessages.REMOVE_NOT_SAVED);
    }
  };

  return { removeGuardianById };
}
