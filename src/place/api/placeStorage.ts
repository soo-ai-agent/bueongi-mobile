import AsyncStorage from "@react-native-async-storage/async-storage";
import type { NativeDestination } from "../../common/types/types";
import type {
  DestinationSelection, LegacyPlace, SavedPlace, StoredLegacyPlaces, StoredRecentDestinations, StoredSavedPlaces
} from "../types/place";
import { StoredSavedPlacesStatus } from "../enums/place";
import { NO_DESTINATION } from "../lib/destinationSelection";

const SAVED_PLACES_V1_KEY: string = "bueongi-saved-places-v1";
const SAVED_PLACES_KEY: string = "bueongi-saved-places-v2";
const RECENTS_KEY: string = "bueongi-recent-destinations-v1";
const SELECTED_DESTINATION_KEY: string = "bueongi-selected-destination-v1";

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

export async function readSavedPlaces(): Promise<StoredSavedPlaces> {
  let raw: string | null;
  try {
    raw = await AsyncStorage.getItem(SAVED_PLACES_KEY);
  } catch {
    return { status: StoredSavedPlacesStatus.UNREADABLE };
  }
  if (!raw) {
    return { status: StoredSavedPlacesStatus.MISSING };
  }
  try {
    const savedPlaces: unknown = JSON.parse(raw);
    if (isSavedPlaceList(savedPlaces)) {
      return { status: StoredSavedPlacesStatus.STORED, savedPlaces };
    }
    return { status: StoredSavedPlacesStatus.UNREADABLE };
  } catch {
    return { status: StoredSavedPlacesStatus.UNREADABLE };
  }
}

export function writeSavedPlaces(savedPlaces: SavedPlace[]): Promise<boolean> {
  return setItem(SAVED_PLACES_KEY, savedPlaces);
}

export async function readLegacyPlaces(): Promise<StoredLegacyPlaces> {
  const legacyPlaces: LegacyPlace[] = [];
  let raw: string | null;
  try {
    raw = await AsyncStorage.getItem(SAVED_PLACES_V1_KEY);
  } catch {
    return { isReadable: false };
  }
  if (!raw) {
    return { isReadable: true, legacyPlaces };
  }
  try {
    const v1: unknown = JSON.parse(raw);
    if (isRecord(v1)) {
      for (const [id, place] of Object.entries(v1)) {
        if (isPlace(place)) {
          legacyPlaces.push({ id, place });
        }
      }
    }
  } catch {
    return { isReadable: true, legacyPlaces: [] };
  }
  return { isReadable: true, legacyPlaces };
}

export async function removeLegacyPlaces(): Promise<void> {
  try {
    await AsyncStorage.removeItem(SAVED_PLACES_V1_KEY);
  } catch {
    return;
  }
}

export async function readRecentDestinations(): Promise<StoredRecentDestinations> {
  let raw: string | null;
  try {
    raw = await AsyncStorage.getItem(RECENTS_KEY);
  } catch {
    return { isReadable: false };
  }
  if (!raw) {
    return { isReadable: true, destinations: [] };
  }
  try {
    const destinations: unknown = JSON.parse(raw);
    if (isPlaceList(destinations)) {
      return { isReadable: true, destinations };
    }
    return { isReadable: true, destinations: [] };
  } catch {
    return { isReadable: true, destinations: [] };
  }
}

export async function loadRecentDestinations(): Promise<NativeDestination[]> {
  const stored: StoredRecentDestinations = await readRecentDestinations();
  if (!stored.isReadable) {
    return [];
  }
  return stored.destinations;
}

export function writeRecentDestinations(destinations: NativeDestination[]): Promise<boolean> {
  return setItem(RECENTS_KEY, destinations);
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
