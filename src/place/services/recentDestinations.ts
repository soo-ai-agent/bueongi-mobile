import { createSerialQueue, type SerialQueue } from "../../common/lib/serialQueue";
import type { NativeDestination } from "../../common/types/types";
import { NEVER_VISITED, readRecentDestinations, writeRecentDestinations } from "../api/placeStorage";
import { RecentDateLabel, visitedDateOf } from "../enums/place";
import { placeKeyOf } from "../../common/lib/placeKey";
import type { RecentDestination, RecentPlace, StoredRecentDestinations } from "../types/place";

const MAX_RECENTS: number = 10;
const MS_PER_DAY: number = 86_400_000;
const inOrder: SerialQueue = createSerialQueue();

export function commitRecentDestination(destination: NativeDestination): Promise<void> {
  return inOrder(async (): Promise<void> => {
    const stored: StoredRecentDestinations = await readRecentDestinations();
    if (!stored.isReadable) {
      return;
    }
    const destinationKey: string = placeKeyOf(destination);
    const others: RecentDestination[] = stored.destinations.filter(
      (recent: RecentDestination) => placeKeyOf(recent) !== destinationKey,
    );
    const visited: RecentDestination = {
      name: destination.name, address: destination.address, lat: destination.lat, lng: destination.lng,
      visitedAt: Date.now()
    };
    const recents: RecentDestination[] = [visited, ...others].slice(0, MAX_RECENTS);
    await writeRecentDestinations(recents);
  });
}

function startOfDay(time: number): number {
  const day: Date = new Date(time);
  const year: number = day.getFullYear();
  const month: number = day.getMonth();
  const date: number = day.getDate();
  return new Date(year, month, date).getTime();
}

export function visitedLabelOf(visitedAt: number, now: number): string {
  if (visitedAt === NEVER_VISITED) {
    return "";
  }
  const daysAgo: number = Math.round((startOfDay(now) - startOfDay(visitedAt)) / MS_PER_DAY);
  if (daysAgo <= 0) {
    return RecentDateLabel.TODAY;
  }
  if (daysAgo === 1) {
    return RecentDateLabel.YESTERDAY;
  }
  const visited: Date = new Date(visitedAt);
  const date: number = visited.getDate();
  return visitedDateOf(visited.getMonth() + 1, date);
}

export function recentPlacesOf(recents: RecentDestination[], now: number): RecentPlace[] {
  return recents.map((recent: RecentDestination): RecentPlace => ({
    name: recent.name, address: recent.address, lat: recent.lat, lng: recent.lng,
    visitedLabel: visitedLabelOf(recent.visitedAt, now)
  }));
}
