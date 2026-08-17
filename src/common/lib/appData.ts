import AsyncStorage from "@react-native-async-storage/async-storage";
import { type NativeDestination, type SavedPlace, type SavedPlaceSlot } from "../types/types";
import { isShareExpired, type CreateShareResponse } from "../../share/api/share";
import { PersistResult, SavePlaceResult } from "../enums/store";
const SAVED_PLACES_V1_KEY: string = "bueongi-saved-places-v1";
const SAVED_PLACE_SLOTS_KEY: string = "bueongi-saved-places-v2";
const RECENTS_KEY: string = "bueongi-recent-destinations-v1";
const SELECTED_DEST_KEY: string = "bueongi-selected-destination-v1";
export const MAX_RECENTS: number = 10;
export const MAX_SAVED_PLACE_SLOTS: number = 6;

const EMPTY_SAVED_PLACE: SavedPlace = { name: "", address: "", lat: 0, lng: 0 };

// 기본 칸은 집 하나만 — 학교·회사는 기본 제공하지 않고, 필요한 사람이 직접 추가한다.
function defaultSlots(): SavedPlaceSlot[] {
  return [{ id: "home", icon: "🏠", label: "집", place: { ...EMPTY_SAVED_PLACE } }];
}

const LEGACY_SLOT_META: Record<string, { icon: string; label: string }> = {
  school: { icon: "🎓", label: "학교" },
  work: { icon: "💼", label: "회사" },
};

async function setItem(key: string, value: object): Promise<boolean> {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

/**
 * 커스텀 슬롯 도입(v2) 전의 고정 3칸(집·학교·회사) 저장분을 옮겨 담는다.
 * 학교·회사는 더 이상 기본 칸이 아니라, 실제로 장소가 등록돼 있던 것만 슬롯으로 살린다.
 */
async function migrateFromV1(): Promise<SavedPlaceSlot[]> {
  const slots: SavedPlaceSlot[] = defaultSlots();
  try {
    const raw = await AsyncStorage.getItem(SAVED_PLACES_V1_KEY);
    if (!raw) {
      return slots;
    }
    const v1: Record<string, SavedPlace> = JSON.parse(raw);
    if (v1.home && v1.home.address) {
      slots[0].place = v1.home;
    }
    for (const key of ["school", "work"]) {
      const place = v1[key];
      if (place && place.address) {
        slots.push({ id: key, ...LEGACY_SLOT_META[key], place });
      }
    }
    await setItem(SAVED_PLACE_SLOTS_KEY, slots);
    await AsyncStorage.removeItem(SAVED_PLACES_V1_KEY);
  } catch {
    return slots;
  }
  return slots;
}

/** 기본 3칸 시절의 v2 저장분 정리 — 장소가 비어 있는 학교·회사 기본 칸은 걷어낸다(직접 추가분은 slot-* id 라 안 걸린다). */
function dropEmptyLegacyDefaults(slots: SavedPlaceSlot[]): SavedPlaceSlot[] {
  return slots.filter(
    (slot) => !((slot.id === "school" || slot.id === "work") && slot.place.address === ""),
  );
}

export async function loadSavedPlaceSlots(): Promise<SavedPlaceSlot[]> {
  try {
    const raw = await AsyncStorage.getItem(SAVED_PLACE_SLOTS_KEY);
    if (!raw) {
      return migrateFromV1();
    }
    const slots: SavedPlaceSlot[] = JSON.parse(raw);
    return dropEmptyLegacyDefaults(slots);
  } catch {
    return defaultSlots();
  }
}

export interface SavedPlaceSlotsOutcome {
  result: SavePlaceResult;
  slots: SavedPlaceSlot[];
}

async function persistSlots(slots: SavedPlaceSlot[]): Promise<SavedPlaceSlotsOutcome> {
  const persisted: boolean = await setItem(SAVED_PLACE_SLOTS_KEY, slots);
  return {
    result: persisted ? SavePlaceResult.SAVED : SavePlaceResult.SAVED_NOT_PERSISTED, slots
  };
}

export async function setSlotPlace(
  slotId: string,
  // 생략은 해당 슬롯 해제(빈 장소 저장) — 해제 호출부가 있다.
  place?: NativeDestination,
): Promise<SavedPlaceSlotsOutcome> {
  const current: SavedPlaceSlot[] = await loadSavedPlaceSlots();
  const saved: SavedPlace = place
    ? { name: place.name, address: place.address, lat: place.lat, lng: place.lng }
    : { ...EMPTY_SAVED_PLACE };
  const next: SavedPlaceSlot[] = [];
  for (const slot of current) {
    next.push(slot.id === slotId ? { ...slot, place: saved } : slot);
  }
  return persistSlots(next);
}

export async function addSavedPlaceSlot(icon: string, label: string): Promise<SavedPlaceSlotsOutcome> {
  const current: SavedPlaceSlot[] = await loadSavedPlaceSlots();
  const id: string = `slot-${Date.now().toString(36)}-${Math.floor(Math.random() * 1e6)}`;
  const next: SavedPlaceSlot[] = [
    ...current, { id, icon, label, place: { ...EMPTY_SAVED_PLACE } }
  ];
  return persistSlots(next);
}

export async function updateSavedPlaceSlotMeta(
  slotId: string,
  icon: string,
  label: string,
): Promise<SavedPlaceSlotsOutcome> {
  const current: SavedPlaceSlot[] = await loadSavedPlaceSlots();
  const next: SavedPlaceSlot[] = [];
  for (const slot of current) {
    next.push(slot.id === slotId ? { ...slot, icon, label } : slot);
  }
  return persistSlots(next);
}

export async function removeSavedPlaceSlot(slotId: string): Promise<SavedPlaceSlotsOutcome> {
  const current: SavedPlaceSlot[] = await loadSavedPlaceSlots();
  return persistSlots(current.filter((slot) => slot.id !== slotId));
}

export async function loadRecentDestinations(): Promise<NativeDestination[]> {
  try {
    const raw = await AsyncStorage.getItem(RECENTS_KEY);
    if (!raw) {
      return [];
    }
    const destinations: NativeDestination[] = JSON.parse(raw);
    return destinations;
  } catch {
    return [];
  }
}
export function addRecentDestination(
  recents: NativeDestination[],
  dest: NativeDestination,
  max: number = MAX_RECENTS,
): NativeDestination[] {
  return [dest, ...recents.filter((d) => d.name !== dest.name)].slice(0, max);
}

export interface CommitRecentOutcome {
  result: PersistResult;
  recents: NativeDestination[];
}
export async function commitRecentDestination(
  dest: NativeDestination,
): Promise<CommitRecentOutcome> {
  const current: NativeDestination[] = await loadRecentDestinations();
  const next: NativeDestination[] = addRecentDestination(current, dest);
  const persisted: boolean = await setItem(RECENTS_KEY, next);
  return {
    result: persisted ? PersistResult.PERSISTED : PersistResult.NOT_PERSISTED, recents: next
  };
}

// 저장된 목적지가 없으면(미선택 상태) undefined.
export async function loadSelectedDestination(): Promise<NativeDestination | undefined> {
  try {
    const raw = await AsyncStorage.getItem(SELECTED_DEST_KEY);
    if (!raw) {
      return undefined;
    }
    const destination: NativeDestination = JSON.parse(raw);
    return destination;
  } catch {
    return undefined;
  }
}
export async function setSelectedDestination(
  // 생략은 선택 해제(저장 삭제) — 해제 호출부가 있다.
  dest?: NativeDestination,
): Promise<boolean> {
  if (!dest) {
    try {
      await AsyncStorage.removeItem(SELECTED_DEST_KEY);
      return true;
    } catch {
      return false;
    }
  }
  return setItem(SELECTED_DEST_KEY, dest);
}

const ACTIVE_SHARE_KEY: string = "bueongi-active-share-v1";
// 활성 공유가 없거나 만료됐으면 undefined.
export async function loadActiveShare(): Promise<CreateShareResponse | undefined> {
  try {
    const raw = await AsyncStorage.getItem(ACTIVE_SHARE_KEY);
    if (!raw) {
      return undefined;
    }
    const share: CreateShareResponse = JSON.parse(raw);
    if (isShareExpired(share)) {
      return undefined;
    }
    return share;
  } catch {
    return undefined;
  }
}
export async function saveActiveShare(share: CreateShareResponse): Promise<boolean> {
  return setItem(ACTIVE_SHARE_KEY, share);
}
export async function clearActiveShare(): Promise<boolean> {
  try {
    await AsyncStorage.removeItem(ACTIVE_SHARE_KEY);
    return true;
  } catch {
    return false;
  }
}
