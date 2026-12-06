import { createSerialQueue, type SerialQueue } from "../../common/lib/serialQueue";
import type { NativeDestination } from "../../common/types/types";
import {
  readLegacyPlaces, readRecentDestinations, readSavedPlaces, removeLegacyPlaces, writeRecentDestinations,
  writeSavedPlaces
} from "../api/placeStorage";
import { LegacySavedPlaceId, SavedPlacesLoadStatus, SavePlaceResult, StoredSavedPlacesStatus } from "../enums/place";
import { HOME_ICON } from "../enums/savedPlaceForm";
import { placeKeyOf } from "../lib/placeKey";
import { isRegistered } from "../lib/savedPlace";
import type {
  SavedPlace, SavedPlacesLoad, SavedPlacesOutcome, StoredLegacyPlaces, StoredRecentDestinations, StoredSavedPlaces
} from "../types/place";

const MAX_RECENTS: number = 10;
const SAVED_PLACE_ID_RANDOM_RANGE: number = 1_000_000;
const SAVED_PLACE_ID_RADIX: number = 36;
const HOME_ID: string = "home";
const UNREADABLE: SavedPlacesLoad = { status: SavedPlacesLoadStatus.UNREADABLE };
const inOrder: SerialQueue = createSerialQueue();

export const MAX_SAVED_PLACES: number = 6;

export function hasSavedPlaceRoom(savedPlaceCount: number): boolean {
  return savedPlaceCount < MAX_SAVED_PLACES;
}

export const EMPTY_PLACE: NativeDestination = { name: "", address: "", lat: 0, lng: 0 };

const LEGACY_SAVED_PLACE_META: Record<LegacySavedPlaceId, { icon: string; label: string }> = {
  [LegacySavedPlaceId.SCHOOL]: { icon: "🎓", label: "학교" },
  [LegacySavedPlaceId.WORK]: { icon: "💼", label: "회사" },
};
const LEGACY_SAVED_PLACE_IDS: LegacySavedPlaceId[] = Object.values(LegacySavedPlaceId);

function newSavedPlaceId(): string {
  const random: number = Math.floor(Math.random() * SAVED_PLACE_ID_RANDOM_RANGE);
  return `slot-${Date.now().toString(SAVED_PLACE_ID_RADIX)}-${random}`;
}

async function migrateFromV1(): Promise<SavedPlacesLoad> {
  const stored: StoredLegacyPlaces = await readLegacyPlaces();
  if (!stored.isReadable) {
    return UNREADABLE;
  }
  const savedPlaces: SavedPlace[] = [{ id: HOME_ID, icon: HOME_ICON, label: "집", place: { ...EMPTY_PLACE } }];
  for (const legacy of stored.legacyPlaces) {
    if (legacy.place.address === "") {
      continue;
    }
    if (legacy.id === HOME_ID) {
      savedPlaces[0] = { ...savedPlaces[0], place: legacy.place };
    }
    for (const id of LEGACY_SAVED_PLACE_IDS) {
      if (legacy.id === id) {
        savedPlaces.push({ id, ...LEGACY_SAVED_PLACE_META[id], place: legacy.place });
      }
    }
  }
  if (stored.legacyPlaces.length > 0 && await writeSavedPlaces(savedPlaces)) {
    await removeLegacyPlaces();
  }
  return { status: SavedPlacesLoadStatus.LOADED, savedPlaces };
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

async function readCurrentSavedPlaces(): Promise<SavedPlacesLoad> {
  const stored: StoredSavedPlaces = await readSavedPlaces();
  switch (stored.status) {
    case StoredSavedPlacesStatus.UNREADABLE:
      return UNREADABLE;
    case StoredSavedPlacesStatus.MISSING:
      return migrateFromV1();
    case StoredSavedPlacesStatus.STORED:
      return { status: SavedPlacesLoadStatus.LOADED, savedPlaces: dropEmptyLegacyDefaults(stored.savedPlaces) };
    default: {
      const unhandled: never = stored;
      return unhandled;
    }
  }
}

export function loadSavedPlaces(): Promise<SavedPlacesLoad> {
  return inOrder(readCurrentSavedPlaces);
}

type SavedPlacesChange = (current: SavedPlace[]) => SavedPlacesOutcome | SavedPlace[];

function changeSavedPlaces(change: SavedPlacesChange): Promise<SavedPlacesOutcome> {
  return inOrder(async (): Promise<SavedPlacesOutcome> => {
    const loaded: SavedPlacesLoad = await readCurrentSavedPlaces();
    if (loaded.status === SavedPlacesLoadStatus.UNREADABLE) {
      return { result: SavePlaceResult.LIST_UNREADABLE };
    }
    const changed: SavedPlacesOutcome | SavedPlace[] = change(loaded.savedPlaces);
    if (!Array.isArray(changed)) {
      return changed;
    }
    if (await writeSavedPlaces(changed)) {
      return { result: SavePlaceResult.SAVED, savedPlaces: changed };
    }
    return { result: SavePlaceResult.CHANGED_NOT_SAVED, savedPlaces: changed };
  });
}

function replaceSavedPlace(
  savedPlaces: SavedPlace[], savedPlaceId: string, changes: Partial<SavedPlace>
): SavedPlace[] {
  const next: SavedPlace[] = [];
  for (const savedPlace of savedPlaces) {
    if (savedPlace.id === savedPlaceId) {
      next.push({ ...savedPlace, ...changes });
    } else {
      next.push(savedPlace);
    }
  }
  return next;
}

export function setPlace(savedPlaceId: string, place: NativeDestination): Promise<SavedPlacesOutcome> {
  return changeSavedPlaces((current: SavedPlace[]): SavedPlace[] =>
    replaceSavedPlace(current, savedPlaceId, { place }));
}

export function addSavedPlace(icon: string, label: string): Promise<SavedPlacesOutcome> {
  return changeSavedPlaces((current: SavedPlace[]): SavedPlacesOutcome | SavedPlace[] => {
    if (!hasSavedPlaceRoom(current.length)) {
      return { result: SavePlaceResult.LIMIT_REACHED, savedPlaces: current };
    }
    return [...current, { id: newSavedPlaceId(), icon, label, place: { ...EMPTY_PLACE } }];
  });
}

export function updateSavedPlaceMeta(savedPlaceId: string, icon: string, label: string): Promise<SavedPlacesOutcome> {
  return changeSavedPlaces((current: SavedPlace[]): SavedPlace[] =>
    replaceSavedPlace(current, savedPlaceId, { icon, label }));
}

export function removeSavedPlace(savedPlaceId: string): Promise<SavedPlacesOutcome> {
  return changeSavedPlaces((current: SavedPlace[]): SavedPlace[] =>
    current.filter((savedPlace) => savedPlace.id !== savedPlaceId));
}

export function commitRecentDestination(destination: NativeDestination): Promise<void> {
  return inOrder(async (): Promise<void> => {
    const stored: StoredRecentDestinations = await readRecentDestinations();
    if (!stored.isReadable) {
      return;
    }
    const destinationKey: string = placeKeyOf(destination);
    const others: NativeDestination[] = stored.destinations.filter((recent) => placeKeyOf(recent) !== destinationKey);
    await writeRecentDestinations([destination, ...others].slice(0, MAX_RECENTS));
  });
}
