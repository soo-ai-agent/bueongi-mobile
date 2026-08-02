import AsyncStorage from "@react-native-async-storage/async-storage";
const ONBOARDED_KEY: string = "bueongi-onboarded-v1";
const CONTACTS_KEY: string = "bueongi-contacts-v1";
export const MAX_CONTACTS: number = 3;

export interface EmergencyContact {
  id: number;
  name: string;
  phone: string;
}

export async function hasSeenOnboarding(): Promise<boolean> {
  try {
    return (await AsyncStorage.getItem(ONBOARDED_KEY)) === "1";
  } catch {
    return false;
  }
}

export async function markOnboardingSeen(): Promise<void> {
  try {
    await AsyncStorage.setItem(ONBOARDED_KEY, "1");
  } catch {
    return;
  }
}

export async function loadContacts(): Promise<EmergencyContact[]> {
  try {
    const raw: string | null = await AsyncStorage.getItem(CONTACTS_KEY);
    if (!raw) {
      return [];
    }
    const contacts: EmergencyContact[] = JSON.parse(raw);
    return contacts;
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
export interface AddContactResult {
  added: boolean;
  persisted: boolean;
  contacts: EmergencyContact[];
}

export async function addContact(
  name: string,
  phone: string,
): Promise<AddContactResult> {
  const current: EmergencyContact[] = await loadContacts();
  if (current.length >= MAX_CONTACTS) {
    return { added: false, persisted: true, contacts: current };
  }
  const next: EmergencyContact[] = [
    ...current,
    { id: Date.now(), name, phone },
  ];
  const persisted = await persistContacts(next);
  return { added: true, persisted, contacts: next };
}

export interface RemoveContactResult {
  persisted: boolean;
  contacts: EmergencyContact[];
}

export async function removeContact(id: number): Promise<RemoveContactResult> {
  const current: EmergencyContact[] = await loadContacts();
  const next: EmergencyContact[] = current.filter(
    (contact) => contact.id !== id,
  );
  const persisted = await persistContacts(next);
  return { persisted, contacts: next };
}
