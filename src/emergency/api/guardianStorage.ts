import AsyncStorage from "@react-native-async-storage/async-storage";
import { GuardianLoadStatus } from "../enums/emergency";
import type { Guardian, GuardianLoad } from "../types/emergency";

const GUARDIANS_KEY: string = "bueongi-contacts-v1";

function isGuardian(value: unknown): value is Guardian {
  return (
    typeof value === "object" && value !== null &&
    "id" in value && typeof value.id === "number" &&
    "name" in value && typeof value.name === "string" &&
    "phone" in value && typeof value.phone === "string"
  );
}

function isGuardianList(value: unknown): value is Guardian[] {
  return Array.isArray(value) && value.every(isGuardian);
}

function guardiansOrEmptyWhenCorrupt(raw: string): Guardian[] {
  let stored: unknown;
  try {
    stored = JSON.parse(raw);
  } catch {
    return [];
  }
  if (!isGuardianList(stored)) {
    return [];
  }
  return stored;
}

export async function loadGuardians(): Promise<GuardianLoad> {
  let raw: string | null;
  try {
    raw = await AsyncStorage.getItem(GUARDIANS_KEY);
  } catch {
    return { status: GuardianLoadStatus.UNREADABLE };
  }
  return { status: GuardianLoadStatus.LOADED, guardians: guardiansOrEmptyWhenCorrupt(raw ?? "") };
}

export async function saveGuardians(guardians: Guardian[]): Promise<boolean> {
  try {
    await AsyncStorage.setItem(GUARDIANS_KEY, JSON.stringify(guardians));
    return true;
  } catch {
    return false;
  }
}
