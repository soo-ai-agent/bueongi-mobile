import { GuardianResultMessages, RemoveGuardianResult } from "../enums/emergency";
import { notify } from "../../common/lib/notify";
import { removeGuardian, type RemoveGuardianOutcome } from "./guardianRegistration";
import type { Guardian } from "../types/emergency";
import { notifyGuardianListUnreadable } from "../lib/guardianNotice";

export async function removeGuardianWithNotice(
  guardianId: number,
  onRemoved: (guardians: Guardian[]) => void,
): Promise<void> {
  const outcome: RemoveGuardianOutcome = await removeGuardian(guardianId);
  switch (outcome.result) {
    case RemoveGuardianResult.LIST_UNREADABLE:
      notifyGuardianListUnreadable();
      return;
    case RemoveGuardianResult.REMOVED_NOT_SAVED:
      onRemoved(outcome.guardians);
      notify.info(GuardianResultMessages.REMOVE_NOT_SAVED);
      return;
    case RemoveGuardianResult.REMOVED:
      onRemoved(outcome.guardians);
      return;
    default: {
      const unhandled: never = outcome;
      return unhandled;
    }
  }
}
