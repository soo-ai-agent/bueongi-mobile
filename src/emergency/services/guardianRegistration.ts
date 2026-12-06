import { loadGuardians, saveGuardians } from "../api/guardianStorage";
import { notify } from "../../common/lib/notify";
import { createSerialQueue, type SerialQueue } from "../../common/lib/serialQueue";
import {
  AddGuardianResult, GuardianLoadStatus, guardianLimitMessage, GuardianResultMessages
} from "../enums/emergency";
import { validateGuardianInput, type GuardianValidationResult } from "../lib/guardianValidation";
import type { Guardian, GuardianLoad } from "../types/emergency";
import { notifyGuardianListUnreadable } from "./guardianNotice";

export const inGuardianOrder: SerialQueue = createSerialQueue();

export const MAX_GUARDIANS: number = 3;

export function hasGuardianRoom(guardianCount: number): boolean {
  return guardianCount < MAX_GUARDIANS;
}

export type AddGuardianOutcome =
  | { result: AddGuardianResult.LIST_UNREADABLE }
  | {
    result: AddGuardianResult.ADDED | AddGuardianResult.ADDED_NOT_SAVED | AddGuardianResult.LIMIT_EXCEEDED;
    guardians: Guardian[];
  };

export function addGuardian(name: string, phone: string): Promise<AddGuardianOutcome> {
  return inGuardianOrder(async (): Promise<AddGuardianOutcome> => {
    const stored: GuardianLoad = await loadGuardians();
    if (stored.status === GuardianLoadStatus.UNREADABLE) {
      return { result: AddGuardianResult.LIST_UNREADABLE };
    }
    const current: Guardian[] = stored.guardians;
    if (!hasGuardianRoom(current.length)) {
      return { result: AddGuardianResult.LIMIT_EXCEEDED, guardians: current };
    }
    const next: Guardian[] = [...current, { id: Date.now(), name, phone }];
    const isSaved: boolean = await saveGuardians(next);
    if (isSaved) {
      return { result: AddGuardianResult.ADDED, guardians: next };
    }
    return { result: AddGuardianResult.ADDED_NOT_SAVED, guardians: next };
  });
}

export async function registerGuardianWithNotice(
  nameRaw: string,
  phoneRaw: string,
  onRegistered: (guardians: Guardian[]) => void,
): Promise<void> {
  const validation: GuardianValidationResult = validateGuardianInput(nameRaw, phoneRaw);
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
      onRegistered(outcome.guardians);
      notify.info(GuardianResultMessages.REGISTER_NOT_SAVED);
      return;
    case AddGuardianResult.ADDED:
      onRegistered(outcome.guardians);
      return;
    default: {
      const unhandled: never = outcome;
      return unhandled;
    }
  }
}
