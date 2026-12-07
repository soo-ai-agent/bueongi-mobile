import type { NativeDestination } from "../types/types";

export function placeKeyOf(place: NativeDestination): string {
  return `${place.name}|${place.lat},${place.lng}`;
}
