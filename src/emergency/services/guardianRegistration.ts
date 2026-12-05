import { loadGuardians, saveGuardians } from "../api/guardianStorage";
import { AddGuardianResult, GuardianLoadStatus, RemoveGuardianResult } from "../enums/emergency";
import type { Guardian, GuardianLoad } from "../types/emergency";

export const MAX_GUARDIANS: number = 3;

export type AddGuardianOutcome =
  | { result: AddGuardianResult.LIST_UNREADABLE }
  | {
    result: AddGuardianResult.ADDED | AddGuardianResult.ADDED_NOT_SAVED | AddGuardianResult.LIMIT_EXCEEDED;
    guardians: Guardian[];
  };

export type RemoveGuardianOutcome =
  | { result: RemoveGuardianResult.LIST_UNREADABLE }
  | { result: RemoveGuardianResult.REMOVED | RemoveGuardianResult.REMOVED_NOT_SAVED; guardians: Guardian[] };

export async function addGuardian(name: string, phone: string): Promise<AddGuardianOutcome> {
  const stored: GuardianLoad = await loadGuardians();
  if (stored.status === GuardianLoadStatus.UNREADABLE) {
    return { result: AddGuardianResult.LIST_UNREADABLE };
  }
  const current: Guardian[] = stored.guardians;
  if (current.length >= MAX_GUARDIANS) {
    return { result: AddGuardianResult.LIMIT_EXCEEDED, guardians: current };
  }
  const next: Guardian[] = [...current, { id: Date.now(), name, phone }];
  const isSaved: boolean = await saveGuardians(next);
  if (isSaved) {
    return { result: AddGuardianResult.ADDED, guardians: next };
  }
  return { result: AddGuardianResult.ADDED_NOT_SAVED, guardians: next };
}

export async function removeGuardian(id: number): Promise<RemoveGuardianOutcome> {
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
}
