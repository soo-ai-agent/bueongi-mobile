import { createSerialQueue, type SerialQueue } from "../../common/lib/serialQueue";
import type { NativeDestination } from "../../common/types/types";
import { readRecentDestinations, writeRecentDestinations } from "../api/placeStorage";
import { placeKeyOf } from "../lib/placeKey";
import type { StoredRecentDestinations } from "../types/place";

const MAX_RECENTS: number = 10;
const inOrder: SerialQueue = createSerialQueue();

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
