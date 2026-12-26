import { NOT_STORED, readStored, removeStored, writeStored } from "../../common/api/deviceStorage";
import type { NativeDestination, DestinationPick } from "../../common/types/types";
import type { StoredHomeAddress } from "../types/place";
import { HomeAddressStatus } from "../enums/place";
import { NO_DESTINATION } from "../../common/lib/destinationPick";

const HOME_ADDRESS_KEY: string = "bueongi-home-address-v1";
const PICKED_DESTINATION_KEY: string = "bueongi-selected-destination-v1";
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

async function setItem(key: string, value: object): Promise<boolean> {
  try {
    const json: string = JSON.stringify(value);
    await writeStored(key, json);
    return true;
  } catch {
    return false;
  }
}

async function removeItem(key: string): Promise<boolean> {
  try {
    await removeStored(key);
    return true;
  } catch {
    return false;
  }
}

export async function readHomeAddress(): Promise<StoredHomeAddress> {
  try {
    const raw: string = await readStored(HOME_ADDRESS_KEY);
    if (raw === NOT_STORED) {
      return NO_HOME_ADDRESS;
    }

    const place: unknown = JSON.parse(raw);
    if (!isPlace(place)) {
      return NO_HOME_ADDRESS;
    }

    return { status: HomeAddressStatus.SAVED, place };
  } catch {
    return NO_HOME_ADDRESS;
  }
}

export function writeHomeAddress(place: NativeDestination): Promise<boolean> {
  return setItem(HOME_ADDRESS_KEY, place);
}

export function removeHomeAddress(): Promise<boolean> {
  return removeItem(HOME_ADDRESS_KEY);
}

export async function loadPickedDestination(): Promise<DestinationPick> {
  try {
    const raw: string = await readStored(PICKED_DESTINATION_KEY);
    if (raw === NOT_STORED) {
      return NO_DESTINATION;
    }

    const destination: unknown = JSON.parse(raw);
    if (!isPlace(destination)) {
      return NO_DESTINATION;
    }

    return { isPicked: true, destination };
  } catch {
    return NO_DESTINATION;
  }
}

export async function setPickedDestination(destination: NativeDestination): Promise<boolean> {
  return setItem(PICKED_DESTINATION_KEY, destination);
}

export function clearPickedDestination(): Promise<boolean> {
  return removeItem(PICKED_DESTINATION_KEY);
}
