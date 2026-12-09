import { makeQueue, type Queue } from "../../common/lib/queue";
import type { NativeDestination } from "../../common/types/types";
import { NEVER_VISITED, readRecentDestinations, writeRecentDestinations } from "../api/placeStorage";
import { RecentDateLabel, getVisitedDate } from "../enums/place";
import { getPlaceKey } from "../../common/lib/placeKey";
import type { RecentDestination, RecentPlace, StoredRecentDestinations } from "../types/place";

const MAXIMUM_RECENTS: number = 10;
const MILLISECONDS_PER_DAY: number = 86_400_000;
const inOrder: Queue = makeQueue();

function getOtherRecents(recents: RecentDestination[], destination: NativeDestination): RecentDestination[] {
  const destinationKey: string = getPlaceKey(destination);
  return recents.filter((recent: RecentDestination) => getPlaceKey(recent) !== destinationKey);
}

function getVisitedNow(destination: NativeDestination): RecentDestination {
  return {
    name: destination.name,
    address: destination.address,
    lat: destination.lat,
    lng: destination.lng,
    visitedAt: Date.now(),
  };
}

export function saveRecentDestination(destination: NativeDestination): Promise<void> {
  return inOrder(async (): Promise<void> => {
    const stored: StoredRecentDestinations = await readRecentDestinations();
    if (!stored.isReadable) {
      return;
    }

    const others: RecentDestination[] = getOtherRecents(stored.destinations, destination);
    const visited: RecentDestination = getVisitedNow(destination);
    const recents: RecentDestination[] = [visited, ...others].slice(0, MAXIMUM_RECENTS);
    await writeRecentDestinations(recents);
  });
}

function startOfDay(time: number): number {
  const date: Date = new Date(time);
  const year: number = date.getFullYear();
  const month: number = date.getMonth();
  const day: number = date.getDate();
  return new Date(year, month, day).getTime();
}

function countDaysBetween(earlier: number, later: number): number {
  const earlierDay: number = startOfDay(earlier);
  const laterDay: number = startOfDay(later);
  return Math.round((laterDay - earlierDay) / MILLISECONDS_PER_DAY);
}

export function getVisitedLabel(visitedAt: number, now: number): string {
  if (visitedAt === NEVER_VISITED) {
    return "";
  }

  const daysAgo: number = countDaysBetween(visitedAt, now);
  if (daysAgo <= 0) {
    return RecentDateLabel.TODAY;
  }
  if (daysAgo === 1) {
    return RecentDateLabel.YESTERDAY;
  }

  const visitedDate: Date = new Date(visitedAt);
  const month: number = visitedDate.getMonth() + 1;
  const day: number = visitedDate.getDate();
  return getVisitedDate(month, day);
}

export function getRecentPlaces(recents: RecentDestination[], now: number): RecentPlace[] {
  return recents.map((recent: RecentDestination): RecentPlace => ({
    name: recent.name,
    address: recent.address,
    lat: recent.lat,
    lng: recent.lng,
    visitedLabel: getVisitedLabel(recent.visitedAt, now),
  }));
}
