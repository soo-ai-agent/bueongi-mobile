import AsyncStorage from "@react-native-async-storage/async-storage";
import type {Guardian} from "../types/emergency";
import {AddGuardianResult, RemoveGuardianResult} from "../enums/emergency";

const GUARDIANS_KEY: string = "bueongi-contacts-v1";
export const MAX_GUARDIANS: number = 3;

/** 기기에 저장된 보호자 목록을 읽는다 — 못 읽으면 빈 목록. */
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

async function saveGuardians(guardians: Guardian[]): Promise<boolean> {
  try {
    await AsyncStorage.setItem(GUARDIANS_KEY, JSON.stringify(guardians));
    return true;
  } catch {
    return false;
  }
}
export interface AddGuardianOutcome {
  result: AddGuardianResult;
  guardians: Guardian[];
}

/** 보호자를 더해 저장한다 — 한도 초과·저장 실패도 삼키지 않고 결과로 알린다. */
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

export interface RemoveGuardianOutcome {
  result: RemoveGuardianResult;
  guardians: Guardian[];
}

/** 보호자를 빼고 저장한다 — 저장 실패도 결과로 알린다. */
export async function removeGuardian(id: number): Promise<RemoveGuardianOutcome> {
  const current: Guardian[] = await loadGuardians();
  const next: Guardian[] = current.filter((guardian) => guardian.id !== id);
  const isSaved: boolean = await saveGuardians(next);
  if (isSaved) {
    return { result: RemoveGuardianResult.REMOVED, guardians: next };
  }
  return { result: RemoveGuardianResult.REMOVED_NOT_SAVED, guardians: next };
}
