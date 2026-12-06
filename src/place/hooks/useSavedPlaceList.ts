import { useCallback, useState } from "react";
import { useFocusEffect } from "@react-navigation/native";
import { notify } from "../../common/lib/notify";
import { PlaceResultMessages, SavedPlaceListStatus, SavedPlacesLoadStatus } from "../enums/place";
import { isRegistered } from "../lib/savedPlace";
import { loadSavedPlaces } from "../services/savedPlaces";
import type { SavedPlace, SavedPlacesLoad } from "../types/place";

export interface SavedPlaceList {
  savedPlaces: SavedPlace[];
  registeredPlaces: SavedPlace[];
  listStatus: SavedPlaceListStatus;
  replaceSavedPlaces: (savedPlaces: SavedPlace[]) => void;
  reloadSavedPlaces: () => void;
}

export function useSavedPlaceList(): SavedPlaceList {
  const [savedPlaces, setSavedPlaces] = useState<SavedPlace[]>([]);
  const [listStatus, setListStatus] = useState<SavedPlaceListStatus>(SavedPlaceListStatus.LOADING);

  const replaceSavedPlaces: (replaced: SavedPlace[]) => void = useCallback((replaced: SavedPlace[]): void => {
    setSavedPlaces(replaced);
    setListStatus(SavedPlaceListStatus.LOADED);
  }, []);

  const applyLoad: (loaded: SavedPlacesLoad) => void = useCallback((loaded: SavedPlacesLoad): void => {
    switch (loaded.status) {
      case SavedPlacesLoadStatus.UNREADABLE:
        setSavedPlaces([]);
        setListStatus(SavedPlaceListStatus.UNREADABLE);
        notify.info(PlaceResultMessages.LIST_UNREADABLE);
        return;
      case SavedPlacesLoadStatus.LOADED:
        replaceSavedPlaces(loaded.savedPlaces);
        return;
      default: {
        const unhandled: never = loaded;
        return unhandled;
      }
    }
  }, [replaceSavedPlaces]);

  const reloadSavedPlaces = (): void => {
    setListStatus(SavedPlaceListStatus.LOADING);
    void loadSavedPlaces().then(applyLoad);
  };

  useFocusEffect(
    useCallback(() => {
      let isActive: boolean = true;
      void loadSavedPlaces().then((loaded: SavedPlacesLoad): void => {
        if (isActive) {
          applyLoad(loaded);
        }
      });
      return () => {
        isActive = false;
      };
    }, [applyLoad]),
  );

  return {
    savedPlaces, registeredPlaces: savedPlaces.filter(isRegistered), listStatus, replaceSavedPlaces, reloadSavedPlaces
  };
}
