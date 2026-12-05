import { setSelectedDestination } from "../api/placeStorage";
import { isRegistered } from "../lib/savedPlace";
import type { Place, SavedPlace } from "../types/place";
import { useSavedPlaceList } from "./useSavedPlaceList";
import type { SavedPlaceList } from "./useSavedPlaceList";

export interface SavedPlaces {
  savedPlaces: SavedPlace[];
  selectSavedPlace: (savedPlace: SavedPlace) => Promise<void>;
}

export function useSavedPlaces(onSelected: (place: Place) => void): SavedPlaces {
  const { savedPlaces }: SavedPlaceList = useSavedPlaceList();
  const registeredPlaces: SavedPlace[] = savedPlaces.filter(isRegistered);

  const selectSavedPlace = async (savedPlace: SavedPlace): Promise<void> => {
    await setSelectedDestination(savedPlace.place);
    onSelected(savedPlace.place);
  };

  return { savedPlaces: registeredPlaces, selectSavedPlace };
}
