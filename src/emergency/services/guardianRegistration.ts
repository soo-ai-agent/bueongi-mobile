import { loadGuardians, saveGuardians } from "../api/guardianStorage";
import { AddGuardianResult } from "../enums/emergency";
import type { Guardian } from "../types/emergency";

export const MAX_GUARDIANS: number = 3;

export interface AddGuardianOutcome {
  result: AddGuardianResult;
  guardians: Guardian[];
}

export async function addGuardian(name: string, phone: string): Promise<AddGuardianOutcome> {
  const current: Guardian[] = await loadGuardians();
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
