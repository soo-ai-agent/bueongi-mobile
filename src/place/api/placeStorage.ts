import AsyncStorage from "@react-native-async-storage/async-storage";
import type { NativeDestination, DestinationSelection } from "../../common/types/types";
import type { RecentDestination, StoredHomeAddress, StoredRecentDestinations } from "../types/place";
import { HomeAddressStatus } from "../enums/place";
import { NO_DESTINATION } from "../../common/lib/destinationSelection";

const HOME_ADDRESS_KEY: string = "bueongi-home-address-v1";
const RECENTS_KEY: string = "bueongi-recent-destinations-v1";
const SELECTED_DESTINATION_KEY: string = "bueongi-selected-destination-v1";
export const NEVER_VISITED: number = 0;
const NO_HOME_ADDRESS: StoredHomeAddress = { status: HomeAddressStatus.NONE };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isPlace(value: unknown): value is NativeDestination {
  if (!isRecord(value)) {
    return false;
  }

  const hasName: boolean = typeof value.name === "string";
  const hasAddress: boolean = typeof value.address === "string";
  const hasPosition: boolean = typeof value.lat === "number" && typeof value.lng === "number";
  return hasName && hasAddress && hasPosition;
}

function getVisitedAt(value: unknown): number {
  if (typeof value === "number") {
    return value;
  }
  return NEVER_VISITED;
}

function makeRecentDestinations(value: unknown): RecentDestination[] {
  if (!Array.isArray(value)) {
    return [];
  }

  const recents: RecentDestination[] = [];
  for (const item of value) {
    if (isRecord(item) && isPlace(item)) {
      const visitedAt: number = getVisitedAt(item.visitedAt);
      recents.push({ name: item.name, address: item.address, lat: item.lat, lng: item.lng, visitedAt });
    }
  }
  return recents;
}

async function setItem(key: string, value: object): Promise<boolean> {
  try {
    const json: string = JSON.stringify(value);
    await AsyncStorage.setItem(key, json);
    return true;
  } catch {
    return false;
  }
}

export async function readHomeAddress(): Promise<StoredHomeAddress> {
  try {
    const raw: string | null = await AsyncStorage.getItem(HOME_ADDRESS_KEY);
    if (!raw) {
      return NO_HOME_ADDRESS;
    }

    const place: unknown = JSON.parse(raw);
    if (!isPlace(place)) {
      return NO_HOME_ADDRESS;
    }

    return { status: HomeAddressStatus.REGISTERED, place };
  } catch {
    return NO_HOME_ADDRESS;
  }
}

export function writeHomeAddress(place: NativeDestination): Promise<boolean> {
  return setItem(HOME_ADDRESS_KEY, place);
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
    const parsed: unknown = JSON.parse(raw);
    return { isReadable: true, destinations: makeRecentDestinations(parsed) };
  } catch {
    return { isReadable: true, destinations: [] };
  }
}

export async function loadRecentDestinations(): Promise<RecentDestination[]> {
  const stored: StoredRecentDestinations = await readRecentDestinations();
  if (!stored.isReadable) {
    return [];
  }
  return stored.destinations;
}

export function writeRecentDestinations(destinations: RecentDestination[]): Promise<boolean> {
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
