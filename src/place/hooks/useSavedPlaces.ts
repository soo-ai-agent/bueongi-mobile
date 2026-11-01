import { useCallback, useState } from "react";
import { useFocusEffect } from "@react-navigation/native";
import { loadSavedPlaces, setSelectedDestination } from "../api/placeStorage";
import type { Place, SavedPlace } from "../types/place";

export interface SavedPlaces {
  savedPlaces: SavedPlace[];
  selectSavedPlace: (savedPlace: SavedPlace) => Promise<void>;
}

/** 장소가 등록된 저장한 장소만 돌려준다. 등록 화면에 다녀온 변화가 보이도록 화면에 돌아올 때마다 다시 읽는다. */
export function useSavedPlaces(onSelected: (place: Place) => void): SavedPlaces {
  const [savedPlaces, setSavedPlaces] = useState<SavedPlace[]>([]);

  useFocusEffect(
    useCallback(() => {
      let isActive: boolean = true;
      void loadSavedPlaces().then((loaded) => {
        if (isActive) {
          setSavedPlaces(loaded.filter((savedPlace) => savedPlace.place.address !== ""));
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
