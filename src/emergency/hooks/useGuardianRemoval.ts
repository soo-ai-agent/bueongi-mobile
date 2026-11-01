import { GuardianResultMessages, RemoveGuardianResult } from "../enums/emergency";
import { notify } from "../../common/lib/notify";
import { removeGuardian, type RemoveGuardianOutcome } from "../api/guardianStorage";
import type { Guardian } from "../types/emergency";

export interface GuardianRemoval {
  removeGuardianById: (guardian: Guardian) => Promise<void>;
}

/** 보호자 삭제 하나만 책임진다 — 저장 실패 알림까지. */
export function useGuardianRemoval(
  onRemoved: (guardians: Guardian[]) => void,
): GuardianRemoval {
  const removeGuardianById = async (guardian: Guardian): Promise<void> => {
    const outcome: RemoveGuardianOutcome = await removeGuardian(guardian.id);
    onRemoved(outcome.guardians);
    if (outcome.result === RemoveGuardianResult.REMOVED_NOT_SAVED) {
      notify.info(GuardianResultMessages.REMOVE_NOT_SAVED);
    }
  };

  return { removeGuardianById };
}
