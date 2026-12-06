import { loadGuardians, saveGuardians } from "../api/guardianStorage";
import { notify } from "../../common/lib/notify";
import { GuardianLoadStatus, GuardianResultMessages, RemoveGuardianResult } from "../enums/emergency";
import type { Guardian, GuardianLoad } from "../types/emergency";
import { notifyGuardianListUnreadable } from "./guardianNotice";
import { inGuardianOrder } from "./guardianRegistration";

export type RemoveGuardianOutcome =
  | { result: RemoveGuardianResult.LIST_UNREADABLE }
  | { result: RemoveGuardianResult.REMOVED | RemoveGuardianResult.REMOVED_NOT_SAVED; guardians: Guardian[] };

export function removeGuardian(id: number): Promise<RemoveGuardianOutcome> {
  return inGuardianOrder(async (): Promise<RemoveGuardianOutcome> => {
    const stored: GuardianLoad = await loadGuardians();
    if (stored.status === GuardianLoadStatus.UNREADABLE) {
      return { result: RemoveGuardianResult.LIST_UNREADABLE };
    }
    const next: Guardian[] = stored.guardians.filter((guardian) => guardian.id !== id);
    const isSaved: boolean = await saveGuardians(next);
    if (isSaved) {
      return { result: RemoveGuardianResult.REMOVED, guardians: next };
    }
    return { result: RemoveGuardianResult.REMOVED_NOT_SAVED, guardians: next };
  });
}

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
