import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  SavedPlaceKey,
  type NativeDestination,
  type SavedPlace,
} from "./types";
import { isShareExpired, type CreateShareResponse } from "./api/share";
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
    const raw: string | null = await AsyncStorage.getItem(SAVED_PLACES_KEY);
    if (!raw) {
      return emptySavedPlaces();
    }
    const savedPlaces: SavedPlaces = JSON.parse(raw);
    return { ...emptySavedPlaces(), ...savedPlaces };
  } catch {
    return emptySavedPlaces();
  }
}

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

export interface SetSavedPlaceResult {
  persisted: boolean;
  savedPlaces: SavedPlaces;
}
export async function setSavedPlace(
  key: SavedPlaceKey,
  place?: NativeDestination,
): Promise<SetSavedPlaceResult> {
  const current: SavedPlaces = await loadSavedPlaces();
  const next: SavedPlaces = {
    ...current,
    [key]: savedPlaceFromDestination(place),
  };
  const persisted = await setItem(SAVED_PLACES_KEY, next);
  return { persisted, savedPlaces: next };
}

export async function loadRecentDestinations(): Promise<NativeDestination[]> {
  try {
    const raw: string | null = await AsyncStorage.getItem(RECENTS_KEY);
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

export interface CommitRecentResult {
  persisted: boolean;
  recents: NativeDestination[];
}
export async function commitRecentDestination(
  dest: NativeDestination,
): Promise<CommitRecentResult> {
  const current: NativeDestination[] = await loadRecentDestinations();
  const next: NativeDestination[] = addRecentDestination(current, dest);
  const persisted = await setItem(RECENTS_KEY, next);
  return { persisted, recents: next };
}

export async function loadSelectedDestination(): Promise<
  NativeDestination | undefined
> {
  try {
    const raw: string | null = await AsyncStorage.getItem(SELECTED_DEST_KEY);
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
export async function loadActiveShare(): Promise<
  CreateShareResponse | undefined
> {
  try {
    const raw: string | null = await AsyncStorage.getItem(ACTIVE_SHARE_KEY);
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
