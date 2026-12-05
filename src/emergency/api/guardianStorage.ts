import AsyncStorage from "@react-native-async-storage/async-storage";
import type {Guardian} from "../types/emergency";
import {RemoveGuardianResult} from "../enums/emergency";

const GUARDIANS_KEY: string = "bueongi-contacts-v1";

export async function loadGuardians(): Promise<Guardian[]> {
  try {
    const raw: string | null = await AsyncStorage.getItem(GUARDIANS_KEY);
    if (!raw) {
      return [];
    }
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

export async function saveGuardians(guardians: Guardian[]): Promise<boolean> {
  try {
    await AsyncStorage.setItem(GUARDIANS_KEY, JSON.stringify(guardians));
    return true;
  } catch {
    return false;
  }
}

export interface RemoveGuardianOutcome {
  result: RemoveGuardianResult;
  guardians: Guardian[];
}

export async function removeGuardian(id: number): Promise<RemoveGuardianOutcome> {
  const current: Guardian[] = await loadGuardians();
  const next: Guardian[] = current.filter((guardian) => guardian.id !== id);
  const isSaved: boolean = await saveGuardians(next);
  if (isSaved) {
    return { result: RemoveGuardianResult.REMOVED, guardians: next };
  }
  return { result: RemoveGuardianResult.REMOVED_NOT_SAVED, guardians: next };
}
