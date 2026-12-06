import { setSelectedDestination } from "../api/placeStorage";
import type { NativeDestination } from "../../common/types/types";
import type { SavedPlace } from "../types/place";

export function useSavedPlaceSelection(
  onSelected: (place: NativeDestination) => void,
): (savedPlace: SavedPlace) => Promise<void> {
  return async (savedPlace: SavedPlace): Promise<void> => {
    await setSelectedDestination(savedPlace.place);
    onSelected(savedPlace.place);
  };
}
