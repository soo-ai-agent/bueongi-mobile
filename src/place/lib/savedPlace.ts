import type { SavedPlace } from "../types/place";

export function isRegistered(savedPlace: SavedPlace): boolean {
  return savedPlace.place.address !== "";
}
