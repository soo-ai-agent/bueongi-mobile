import { useCallback, useState } from "react";
import { useFocusEffect } from "@react-navigation/native";
import { loadSavedPlaces, setSelectedDestination } from "../api/placeStorage";
import type { Place, SavedPlace } from "../types/place";

export interface SavedPlaces {
  savedPlaces: SavedPlace[];
  selectSavedPlace: (savedPlace: SavedPlace) => Promise<void>;
}

export function useSavedPlaces(onSelected: (place: Place) => void): SavedPlaces {
  const [savedPlaces, setSavedPlaces] = useState<SavedPlace[]>([]);

  useFocusEffect(
    useCallback(() => {
      let isActive: boolean = true;
      void loadSavedPlaces().then((loaded) => {
        const registeredPlaces: SavedPlace[] = loaded.filter((savedPlace) => savedPlace.place.address !== "");
        if (isActive) {
          setSavedPlaces(registeredPlaces);
        }
      });
      return () => {
        isActive = false;
      };
    }, []),
  );

  const selectSavedPlace = async (savedPlace: SavedPlace): Promise<void> => {
    await setSelectedDestination(savedPlace.place);
    onSelected(savedPlace.place);
  };

  return { savedPlaces, selectSavedPlace };
}
