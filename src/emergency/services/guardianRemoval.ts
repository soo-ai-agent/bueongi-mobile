import { GuardianResultMessages, RemoveGuardianResult } from "../enums/emergency";
import { notify } from "../../common/lib/notify";
import { removeGuardian, type RemoveGuardianOutcome } from "./guardianRegistration";
import type { Guardian } from "../types/emergency";

export async function removeGuardianWithNotice(
  guardianId: number,
  onRemoved: (guardians: Guardian[]) => void,
): Promise<void> {
  const outcome: RemoveGuardianOutcome = await removeGuardian(guardianId);
  if (outcome.result === RemoveGuardianResult.LIST_UNREADABLE) {
    notify.info(GuardianResultMessages.LIST_UNREADABLE);
    return;
  }
  onRemoved(outcome.guardians);
  if (outcome.result === RemoveGuardianResult.REMOVED_NOT_SAVED) {
    notify.info(GuardianResultMessages.REMOVE_NOT_SAVED);
  }
}
