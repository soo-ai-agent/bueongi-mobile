import { setSelectedDestination } from "../api/placeStorage";
import { isRegistered } from "../lib/savedPlace";
import type { NativeDestination } from "../../common/types/types";
import type { SavedPlace } from "../types/place";
import { useSavedPlaceList } from "./useSavedPlaceList";
import type { SavedPlaceList } from "./useSavedPlaceList";

export interface RegisteredPlaces {
  registeredPlaces: SavedPlace[];
  selectSavedPlace: (savedPlace: SavedPlace) => Promise<void>;
}

export function useRegisteredPlaces(onSelected: (place: NativeDestination) => void): RegisteredPlaces {
  const { savedPlaces }: SavedPlaceList = useSavedPlaceList();
  const registeredPlaces: SavedPlace[] = savedPlaces.filter(isRegistered);

  const selectSavedPlace = async (savedPlace: SavedPlace): Promise<void> => {
    await setSelectedDestination(savedPlace.place);
    onSelected(savedPlace.place);
  };

  return { registeredPlaces, selectSavedPlace };
}
