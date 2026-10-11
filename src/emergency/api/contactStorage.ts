import AsyncStorage from "@react-native-async-storage/async-storage";
import type {EmergencyContact} from "../types/emergency";
import {AddContactResult, RemoveContactResult} from "../enums/emergency";

const CONTACTS_KEY: string = "bueongi-contacts-v1";
export const MAX_CONTACTS: number = 3;

export async function loadContacts(): Promise<EmergencyContact[]> {
  try {
    const raw = await AsyncStorage.getItem(CONTACTS_KEY);
    if (!raw) {
      return [];
    }
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

async function persistContacts(contacts: EmergencyContact[]): Promise<boolean> {
  try {
    await AsyncStorage.setItem(CONTACTS_KEY, JSON.stringify(contacts));
    return true;
  } catch {
    return false;
  }
}
export interface AddContactOutcome {
  result: AddContactResult;
  contacts: EmergencyContact[];
}

export async function addContact(name: string, phone: string): Promise<AddContactOutcome> {
  const current: EmergencyContact[] = await loadContacts();
  if (current.length >= MAX_CONTACTS) {
    return { result: AddContactResult.LIMIT_EXCEEDED, contacts: current };
  }
  const next: EmergencyContact[] = [...current, { id: Date.now(), name, phone }];
  const persisted: boolean = await persistContacts(next);
  return {
    result: persisted ? AddContactResult.ADDED : AddContactResult.ADDED_NOT_PERSISTED,
    contacts: next
  };
}

export interface RemoveContactOutcome {
  result: RemoveContactResult;
  contacts: EmergencyContact[];
}

export async function removeContact(id: number): Promise<RemoveContactOutcome> {
  const current: EmergencyContact[] = await loadContacts();
  const next: EmergencyContact[] = current.filter((contact) => contact.id !== id);
  const persisted: boolean = await persistContacts(next);
  return {
    result: persisted ? RemoveContactResult.REMOVED : RemoveContactResult.REMOVED_NOT_PERSISTED,
    contacts: next
  };
}
