import AsyncStorage from "@react-native-async-storage/async-storage";
import { type NativeDestination, type SavedPlace } from "../../types/common/types";
import { isShareExpired, type CreateShareResponse } from "../../api/share/share";
import { SavedPlaceKey } from "../../enums/place/place";
import { PersistResult, SavePlaceResult } from "../../enums/common/store";
const SAVED_PLACES_KEY: string = "bueongi-saved-places-v1";
const RECENTS_KEY: string = "bueongi-recent-destinations-v1";
const SELECTED_DEST_KEY: string = "bueongi-selected-destination-v1";
export const MAX_RECENTS: number = 10;
export const SAVED_PLACE_KEYS: readonly SavedPlaceKey[] = [
  SavedPlaceKey.HOME,
  SavedPlaceKey.SCHOOL,
  SavedPlaceKey.WORK,
];

export type SavedPlaces = Record<SavedPlaceKey, SavedPlace>;

const EMPTY_SAVED_PLACE: SavedPlace = { name: "", address: "", lat: 0, lng: 0 };

function emptySavedPlaces(): SavedPlaces {
  return {
    home: { ...EMPTY_SAVED_PLACE },
    school: { ...EMPTY_SAVED_PLACE },
    work: { ...EMPTY_SAVED_PLACE },
  };
}

async function setItem(key: string, value: object): Promise<boolean> {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export async function loadSavedPlaces(): Promise<SavedPlaces> {
  try {
    const raw = await AsyncStorage.getItem(SAVED_PLACES_KEY);
    if (!raw) {
      return emptySavedPlaces();
    }
    const savedPlaces: SavedPlaces = JSON.parse(raw);
    return savedPlaces;
  } catch {
    return emptySavedPlaces();
  }
}

// 장소 미지정(해제)이면 빈 장소로 초기화한다.
function savedPlaceFromDestination(place?: NativeDestination): SavedPlace {
  if (!place) {
    return { ...EMPTY_SAVED_PLACE };
  }
  return {
    name: place.name,
    address: place.address,
    lat: place.lat,
    lng: place.lng,
  };
}

export interface SetSavedPlaceOutcome {
  result: SavePlaceResult;
  savedPlaces: SavedPlaces;
}
export async function setSavedPlace(
  key: SavedPlaceKey,
  // 생략은 해당 슬롯 해제(빈 장소 저장) — 해제 호출부가 있다.
  place?: NativeDestination,
): Promise<SetSavedPlaceOutcome> {
  const current: SavedPlaces = await loadSavedPlaces();
  const next: SavedPlaces = {
    ...current,
    [key]: savedPlaceFromDestination(place),
  };
  const persisted: boolean = await setItem(SAVED_PLACES_KEY, next);
  return {
    result: persisted ? SavePlaceResult.SAVED : SavePlaceResult.SAVED_NOT_PERSISTED,
    savedPlaces: next,
  };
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
    result: persisted ? PersistResult.PERSISTED : PersistResult.NOT_PERSISTED,
    recents: next,
  };
}

// 저장된 목적지가 없으면(미선택 상태) undefined.
export async function loadSelectedDestination(): Promise<
  NativeDestination | undefined
> {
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
export async function loadActiveShare(): Promise<
  CreateShareResponse | undefined
> {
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
export async function saveActiveShare(
  share: CreateShareResponse,
): Promise<boolean> {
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
