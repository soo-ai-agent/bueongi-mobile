import type { NativeDestination } from "../../common/types/types";

export function placeKeyOf(place: NativeDestination): string {
  return `${place.name}|${place.lat},${place.lng}`;
}
