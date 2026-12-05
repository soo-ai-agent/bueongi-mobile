import { useCallback, useState } from "react";
import { useFocusEffect } from "@react-navigation/native";
import { loadSavedPlaces } from "../api/placeStorage";
import type { SavedPlace } from "../types/place";

export interface SavedPlaceList {
  savedPlaces: SavedPlace[];
  replaceSavedPlaces: (savedPlaces: SavedPlace[]) => void;
}

export function useSavedPlaceList(): SavedPlaceList {
  const [savedPlaces, setSavedPlaces] = useState<SavedPlace[]>([]);

  useFocusEffect(
    useCallback(() => {
      let isActive: boolean = true;
      void loadSavedPlaces().then((loaded) => {
        if (isActive) {
          setSavedPlaces(loaded);
        }
      });
      return () => {
        isActive = false;
      };
    }, []),
  );

  return { savedPlaces, replaceSavedPlaces: setSavedPlaces };
}
