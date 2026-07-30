import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * 네이티브 로컬 저장소 — 웹앱 localStorage(온보딩 플래그·긴급 연락처)의 RN 이식.
 * 온보딩 완료 플래그와 보호자 목록만 담는 소량 상태다(민감정보 아님 → async-storage).
 * 저장 실패(용량 등)는 삼키지 않고 persisted=false로 정직하게 돌려준다 — 화면이 거짓 "저장됨"을 말하지 않도록.
 */

const ONBOARDED_KEY: string = 'bueongi-onboarded-v1';
const CONTACTS_KEY: string = 'bueongi-contacts-v1';

/** 긴급 연락처는 최대 3명(웹앱 MAX_CONTACTS와 동일). */
export const MAX_CONTACTS: number = 3;

export interface EmergencyContact {
  id: number;
  name: string;
  phone: string;
}

export async function hasSeenOnboarding(): Promise<boolean> {
  try {
    return (await AsyncStorage.getItem(ONBOARDED_KEY)) === '1';
  } catch {
    return false; // 저장소 접근 불가 → 온보딩 노출(안전측 폴백).
  }
}

export async function markOnboardingSeen(): Promise<void> {
  try {
    await AsyncStorage.setItem(ONBOARDED_KEY, '1');
  } catch {
    // 비영속 무해 — 다음 콜드스타트에 온보딩이 또 떠도 흐름은 진행된다.
  }
}

function isEmergencyContact(value: unknown): value is EmergencyContact {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const candidate: Partial<EmergencyContact> = value as Partial<EmergencyContact>;
  return (
    typeof candidate.id === 'number' &&
    typeof candidate.name === 'string' &&
    typeof candidate.phone === 'string'
  );
}

export async function loadContacts(): Promise<EmergencyContact[]> {
  try {
    const raw: string | null = await AsyncStorage.getItem(CONTACTS_KEY);
    if (!raw) {
      return [];
    }
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }
    return parsed.filter(isEmergencyContact);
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

/** 연락처 추가 결과 — added(정원 초과 여부)와 persisted(실제 저장 여부)를 분리해 정직하게 돌려준다. */
export interface AddContactResult {
  added: boolean;
  persisted: boolean;
  contacts: EmergencyContact[];
}

export async function addContact(name: string, phone: string): Promise<AddContactResult> {
  const current: EmergencyContact[] = await loadContacts();
  if (current.length >= MAX_CONTACTS) {
    return { added: false, persisted: true, contacts: current };
  }
  const next: EmergencyContact[] = [...current, { id: Date.now(), name, phone }];
  const persisted = await persistContacts(next);
  return { added: true, persisted, contacts: next };
}

export interface RemoveContactResult {
  persisted: boolean;
  contacts: EmergencyContact[];
}

export async function removeContact(id: number): Promise<RemoveContactResult> {
  const current: EmergencyContact[] = await loadContacts();
  const next: EmergencyContact[] = current.filter((contact) => contact.id !== id);
  const persisted = await persistContacts(next);
  return { persisted, contacts: next };
}
