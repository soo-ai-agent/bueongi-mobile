import { useCallback, useState } from "react";
import { useFocusEffect } from "@react-navigation/native";
import { notify } from "../../common/lib/notify";
import { PlaceResultMessages, SavedPlacesLoadStatus } from "../enums/place";
import { isRegistered } from "../lib/savedPlace";
import { loadSavedPlaces } from "../services/savedPlaces";
import type { SavedPlace } from "../types/place";

export interface SavedPlaceList {
  savedPlaces: SavedPlace[];
  registeredPlaces: SavedPlace[];
  isLoaded: boolean;
  replaceSavedPlaces: (savedPlaces: SavedPlace[]) => void;
}

export function useSavedPlaceList(): SavedPlaceList {
  const [savedPlaces, setSavedPlaces] = useState<SavedPlace[]>([]);
  const [isLoaded, setIsLoaded] = useState<boolean>(false);

  const replaceSavedPlaces: (replaced: SavedPlace[]) => void = useCallback((replaced: SavedPlace[]): void => {
    setSavedPlaces(replaced);
    setIsLoaded(true);
  }, []);

  useFocusEffect(
    useCallback(() => {
      let isActive: boolean = true;
      void loadSavedPlaces().then((loaded) => {
        if (!isActive) {
          return;
        }
        if (loaded.status === SavedPlacesLoadStatus.UNREADABLE) {
          setSavedPlaces([]);
          setIsLoaded(false);
          notify.info(PlaceResultMessages.LIST_UNREADABLE);
          return;
        }
        replaceSavedPlaces(loaded.savedPlaces);
      });
      return () => {
        isActive = false;
      };
    }, [replaceSavedPlaces]),
  );

  return { savedPlaces, registeredPlaces: savedPlaces.filter(isRegistered), isLoaded, replaceSavedPlaces };
}
