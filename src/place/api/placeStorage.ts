import AsyncStorage from "@react-native-async-storage/async-storage";
import type { NativeDestination } from "../../common/types/types";
import type { Place, SavedPlace } from "../types/place";
import { SavePlaceResult } from "../enums/place";
const SAVED_PLACES_V1_KEY: string = "bueongi-saved-places-v1";
const SAVED_PLACES_KEY: string = "bueongi-saved-places-v2";
const RECENTS_KEY: string = "bueongi-recent-destinations-v1";
const SELECTED_DESTINATION_KEY: string = "bueongi-selected-destination-v1";
const MAX_RECENTS: number = 10;
export const MAX_SAVED_PLACES: number = 6;

export const EMPTY_PLACE: Place = { name: "", address: "", lat: 0, lng: 0 };

function defaultSavedPlaces(): SavedPlace[] {
  return [{ id: "home", icon: "🏠", label: "집", place: { ...EMPTY_PLACE } }];
}

const LEGACY_SAVED_PLACE_META: Record<string, { icon: string; label: string }> = {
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

async function migrateFromV1(): Promise<SavedPlace[]> {
  const savedPlaces: SavedPlace[] = defaultSavedPlaces();
  try {
    const raw: string | null = await AsyncStorage.getItem(SAVED_PLACES_V1_KEY);
    if (!raw) {
      return savedPlaces;
    }
    const v1: Record<string, Place> = JSON.parse(raw);
    if (v1.home && v1.home.address) {
      savedPlaces[0].place = v1.home;
    }
    for (const key of ["school", "work"]) {
      const place: Place | undefined = v1[key];
      if (place && place.address) {
        savedPlaces.push({ id: key, ...LEGACY_SAVED_PLACE_META[key], place });
      }
    }
    await setItem(SAVED_PLACES_KEY, savedPlaces);
    await AsyncStorage.removeItem(SAVED_PLACES_V1_KEY);
  } catch {
    return savedPlaces;
  }
  return savedPlaces;
}

function dropEmptyLegacyDefaults(savedPlaces: SavedPlace[]): SavedPlace[] {
  const kept: SavedPlace[] = [];
  for (const savedPlace of savedPlaces) {
    const isLegacyDefault: boolean = savedPlace.id === "school" || savedPlace.id === "work";
    const isEmpty: boolean = savedPlace.place.address === "";
    if (isLegacyDefault && isEmpty) {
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
    const savedPlaces: SavedPlace[] = JSON.parse(raw);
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

export async function setPlace(
  savedPlaceId: string,
  place: NativeDestination,
): Promise<SavedPlacesOutcome> {
  const current: SavedPlace[] = await loadSavedPlaces();
  const saved: Place = { name: place.name, address: place.address, lat: place.lat, lng: place.lng };
  const next: SavedPlace[] = [];
  for (const savedPlace of current) {
    if (savedPlace.id === savedPlaceId) {
      next.push({ ...savedPlace, place: saved });
    } else {
      next.push(savedPlace);
    }
  }
  return saveSavedPlaces(next);
}

export async function addSavedPlace(icon: string, label: string): Promise<SavedPlacesOutcome> {
  const current: SavedPlace[] = await loadSavedPlaces();
  const id: string = `slot-${Date.now().toString(36)}-${Math.floor(Math.random() * 1e6)}`;
  const next: SavedPlace[] = [
    ...current, { id, icon, label, place: { ...EMPTY_PLACE } }
  ];
  return saveSavedPlaces(next);
}

export async function updateSavedPlaceMeta(
  savedPlaceId: string,
  icon: string,
  label: string,
): Promise<SavedPlacesOutcome> {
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
}

export async function removeSavedPlace(savedPlaceId: string): Promise<SavedPlacesOutcome> {
  const current: SavedPlace[] = await loadSavedPlaces();
  return saveSavedPlaces(current.filter((savedPlace) => savedPlace.id !== savedPlaceId));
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

export async function commitRecentDestination(destination: NativeDestination): Promise<void> {
  const current: NativeDestination[] = await loadRecentDestinations();
  const others: NativeDestination[] = current.filter((recent) => recent.name !== destination.name);
  const next: NativeDestination[] = [destination, ...others].slice(0, MAX_RECENTS);
  await setItem(RECENTS_KEY, next);
}

export async function loadSelectedDestination(): Promise<NativeDestination | undefined> {
  try {
    const raw: string | null = await AsyncStorage.getItem(SELECTED_DESTINATION_KEY);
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
  destination?: NativeDestination,
): Promise<boolean> {
  if (!destination) {
    try {
      await AsyncStorage.removeItem(SELECTED_DESTINATION_KEY);
      return true;
    } catch {
      return false;
    }
  }
  return setItem(SELECTED_DESTINATION_KEY, destination);
}
