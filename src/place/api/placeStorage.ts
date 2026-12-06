import AsyncStorage from "@react-native-async-storage/async-storage";
import type { NativeDestination } from "../../common/types/types";
import type { DestinationSelection, StoredHomeAddress, StoredRecentDestinations } from "../types/place";
import { HomeAddressStatus } from "../enums/place";
import { NO_DESTINATION } from "../lib/destinationSelection";

const HOME_ADDRESS_KEY: string = "bueongi-home-address-v1";
const RECENTS_KEY: string = "bueongi-recent-destinations-v1";
const SELECTED_DESTINATION_KEY: string = "bueongi-selected-destination-v1";
const NO_HOME_ADDRESS: StoredHomeAddress = { status: HomeAddressStatus.NONE };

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

async function setItem(key: string, value: object): Promise<boolean> {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(value));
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
