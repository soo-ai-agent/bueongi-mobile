import AsyncStorage from "@react-native-async-storage/async-storage";
import { createSerialQueue, type SerialQueue } from "../../common/lib/serialQueue";
import type { NativeDestination } from "../../common/types/types";
import type { DestinationSelection, SavedPlace } from "../types/place";
import { LegacySavedPlaceId, SavePlaceResult } from "../enums/place";
import { NO_DESTINATION } from "../lib/destinationSelection";
import { placeKeyOf } from "../lib/placeKey";
import { isRegistered } from "../lib/savedPlace";

const SAVED_PLACES_V1_KEY: string = "bueongi-saved-places-v1";
const SAVED_PLACES_KEY: string = "bueongi-saved-places-v2";
const RECENTS_KEY: string = "bueongi-recent-destinations-v1";
const SELECTED_DESTINATION_KEY: string = "bueongi-selected-destination-v1";
const MAX_RECENTS: number = 10;
const SAVED_PLACE_ID_RANDOM_RANGE: number = 1_000_000;
const inOrder: SerialQueue = createSerialQueue();

export const MAX_SAVED_PLACES: number = 6;

export function hasSavedPlaceRoom(savedPlaceCount: number): boolean {
  return savedPlaceCount < MAX_SAVED_PLACES;
}

export const EMPTY_PLACE: NativeDestination = { name: "", address: "", lat: 0, lng: 0 };

function defaultSavedPlaces(): SavedPlace[] {
  return [{ id: "home", icon: "🏠", label: "집", place: { ...EMPTY_PLACE } }];
}

const LEGACY_SAVED_PLACE_META: Record<LegacySavedPlaceId, { icon: string; label: string }> = {
  [LegacySavedPlaceId.SCHOOL]: { icon: "🎓", label: "학교" },
  [LegacySavedPlaceId.WORK]: { icon: "💼", label: "회사" },
};
const LEGACY_SAVED_PLACE_IDS: LegacySavedPlaceId[] = Object.values(LegacySavedPlaceId);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isPlace(value: unknown): value is NativeDestination {
  return isRecord(value) && typeof value.name === "string" && typeof value.address === "string"
    && typeof value.lat === "number" && typeof value.lng === "number";
}

function isPlaceList(value: unknown): value is NativeDestination[] {
  return Array.isArray(value) && value.every(isPlace);
}

function isSavedPlace(value: unknown): value is SavedPlace {
  return isRecord(value) && typeof value.id === "string" && typeof value.icon === "string"
    && typeof value.label === "string" && isPlace(value.place);
}

function isSavedPlaceList(value: unknown): value is SavedPlace[] {
  return Array.isArray(value) && value.every(isSavedPlace);
}

async function setItem(key: string, value: object): Promise<boolean> {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

function withV1Place(savedPlace: SavedPlace, v1: Record<string, unknown>): SavedPlace {
  const place: unknown = v1[savedPlace.id];
  if (!isPlace(place)) {
    return savedPlace;
  }
  return { ...savedPlace, place };
}

async function migrateFromV1(): Promise<SavedPlace[]> {
  const savedPlaces: SavedPlace[] = defaultSavedPlaces();
  try {
    const raw: string | null = await AsyncStorage.getItem(SAVED_PLACES_V1_KEY);
    if (!raw) {
      return savedPlaces;
    }
    const v1: unknown = JSON.parse(raw);
    if (!isRecord(v1)) {
      return savedPlaces;
    }
    const home: SavedPlace = withV1Place(savedPlaces[0], v1);
    if (isRegistered(home)) {
      savedPlaces[0] = home;
    }
    for (const id of LEGACY_SAVED_PLACE_IDS) {
      const legacy: SavedPlace = withV1Place({ id, ...LEGACY_SAVED_PLACE_META[id], place: { ...EMPTY_PLACE } }, v1);
      if (isRegistered(legacy)) {
        savedPlaces.push(legacy);
      }
    }
    const isMigrated: boolean = await setItem(SAVED_PLACES_KEY, savedPlaces);
    if (isMigrated) {
      await AsyncStorage.removeItem(SAVED_PLACES_V1_KEY);
    }
  } catch {
    return savedPlaces;
  }
  return savedPlaces;
}

function dropEmptyLegacyDefaults(savedPlaces: SavedPlace[]): SavedPlace[] {
  const kept: SavedPlace[] = [];
  for (const savedPlace of savedPlaces) {
    const isLegacyDefault: boolean = LEGACY_SAVED_PLACE_IDS.some((legacyId) => legacyId === savedPlace.id);
    if (isLegacyDefault && !isRegistered(savedPlace)) {
      continue;
    }
    kept.push(savedPlace);
  }
  return kept;
}

export async function loadSavedPlaces(): Promise<SavedPlace[]> {
  try {
    const raw: string | null = await AsyncStorage.getItem(SAVED_PLACES_KEY);
    if (!raw) {
      return migrateFromV1();
    }
    const savedPlaces: unknown = JSON.parse(raw);
    if (!isSavedPlaceList(savedPlaces)) {
      return defaultSavedPlaces();
    }
    return dropEmptyLegacyDefaults(savedPlaces);
  } catch {
    return defaultSavedPlaces();
  }
}

export interface SavedPlacesOutcome {
  result: SavePlaceResult;
  savedPlaces: SavedPlace[];
}

async function saveSavedPlaces(savedPlaces: SavedPlace[]): Promise<SavedPlacesOutcome> {
  const isSaved: boolean = await setItem(SAVED_PLACES_KEY, savedPlaces);
  if (isSaved) {
    return { result: SavePlaceResult.SAVED, savedPlaces };
  }
  return { result: SavePlaceResult.CHANGED_NOT_SAVED, savedPlaces };
}

export function setPlace(savedPlaceId: string, place: NativeDestination): Promise<SavedPlacesOutcome> {
  return inOrder(async (): Promise<SavedPlacesOutcome> => {
    const current: SavedPlace[] = await loadSavedPlaces();
    const next: SavedPlace[] = [];
    for (const savedPlace of current) {
      if (savedPlace.id === savedPlaceId) {
        next.push({ ...savedPlace, place });
      } else {
        next.push(savedPlace);
      }
    }
    return saveSavedPlaces(next);
  });
}

export function addSavedPlace(icon: string, label: string): Promise<SavedPlacesOutcome> {
  return inOrder(async (): Promise<SavedPlacesOutcome> => {
    const current: SavedPlace[] = await loadSavedPlaces();
    if (!hasSavedPlaceRoom(current.length)) {
      return { result: SavePlaceResult.LIMIT_REACHED, savedPlaces: current };
    }
    const id: string = `slot-${Date.now().toString(36)}-${Math.floor(Math.random() * SAVED_PLACE_ID_RANDOM_RANGE)}`;
    return saveSavedPlaces([...current, { id, icon, label, place: { ...EMPTY_PLACE } }]);
  });
}

export function updateSavedPlaceMeta(
  savedPlaceId: string,
  icon: string,
  label: string,
): Promise<SavedPlacesOutcome> {
  return inOrder(async (): Promise<SavedPlacesOutcome> => {
    const current: SavedPlace[] = await loadSavedPlaces();
    const next: SavedPlace[] = [];
    for (const savedPlace of current) {
      if (savedPlace.id === savedPlaceId) {
        next.push({ ...savedPlace, icon, label });
      } else {
        next.push(savedPlace);
      }
    }
    return saveSavedPlaces(next);
  });
}

export function removeSavedPlace(savedPlaceId: string): Promise<SavedPlacesOutcome> {
  return inOrder(async (): Promise<SavedPlacesOutcome> => {
    const current: SavedPlace[] = await loadSavedPlaces();
    return saveSavedPlaces(current.filter((savedPlace) => savedPlace.id !== savedPlaceId));
  });
}

export async function loadRecentDestinations(): Promise<NativeDestination[]> {
  try {
    const raw: string | null = await AsyncStorage.getItem(RECENTS_KEY);
    if (!raw) {
      return [];
    }
    const destinations: unknown = JSON.parse(raw);
    if (!isPlaceList(destinations)) {
      return [];
    }
    return destinations;
  } catch {
    return [];
  }
}

export async function commitRecentDestination(destination: NativeDestination): Promise<void> {
  const current: NativeDestination[] = await loadRecentDestinations();
  const destinationKey: string = placeKeyOf(destination);
  const others: NativeDestination[] = current.filter((recent) => placeKeyOf(recent) !== destinationKey);
  const next: NativeDestination[] = [destination, ...others].slice(0, MAX_RECENTS);
  await setItem(RECENTS_KEY, next);
}

export async function loadSelectedDestination(): Promise<DestinationSelection> {
  try {
    const raw: string | null = await AsyncStorage.getItem(SELECTED_DESTINATION_KEY);
    if (!raw) {
      return NO_DESTINATION;
    }
    const destination: unknown = JSON.parse(raw);
    if (!isPlace(destination)) {
      return NO_DESTINATION;
    }
    return { isSelected: true, destination };
  } catch {
    return NO_DESTINATION;
  }
}

export async function setSelectedDestination(destination: NativeDestination): Promise<boolean> {
  return setItem(SELECTED_DESTINATION_KEY, destination);
}

export async function clearSelectedDestination(): Promise<boolean> {
  try {
    await AsyncStorage.removeItem(SELECTED_DESTINATION_KEY);
    return true;
  } catch {
    return false;
  }
}
