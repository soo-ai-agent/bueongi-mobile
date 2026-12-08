import type { NativeDestination } from "../types/types";

export function getPlaceKey(place: NativeDestination): string {
  return `${place.name}|${place.lat},${place.lng}`;
}
