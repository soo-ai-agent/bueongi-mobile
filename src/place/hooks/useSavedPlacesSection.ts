import { useCallback, useState } from "react";
import { useFocusEffect } from "@react-navigation/native";
import { loadSavedPlaces, setSavedPlace } from "../../common/lib/appData";
import type { SavedPlaces } from "../../common/lib/appData";
import { notify } from "../../common/lib/notify";
import { PlaceResultMessages } from "../../common/enums/messages";
import { SavedPlaceKey } from "../../common/enums/place";
import { SavePlaceResult } from "../../common/enums/store";

const EMPTY_SAVED_PLACES: SavedPlaces = {
  home: { name: "", address: "", lat: 0, lng: 0 },
  school: { name: "", address: "", lat: 0, lng: 0 },
  work: { name: "", address: "", lat: 0, lng: 0 },
};

export interface SavedPlacesSectionState {
  savedPlaces: SavedPlaces;
  clearPlace: (key: SavedPlaceKey) => Promise<void>;
}

export function useSavedPlacesSection(): SavedPlacesSectionState {
  const [savedPlaces, setSavedPlaces] = useState<SavedPlaces>(EMPTY_SAVED_PLACES);

  // 장소검색에서 등록하고 돌아오면 즉시 반영되도록 포커스마다 재조회한다.
  useFocusEffect(
    useCallback(() => {
      let active: boolean = true;
      void loadSavedPlaces().then((places) => {
        if (active) {
          setSavedPlaces(places);
        }
      });
      return () => {
        active = false;
      };
    }, []),
  );

  // 해제 — 저장 실패 시 거짓 "해제됨" 금지, 비영속 사실을 정직 고지.
  const clearPlace = useCallback(async function clearSavedPlace(key: SavedPlaceKey): Promise<void> {
    const { result, savedPlaces: next } = await setSavedPlace(key);
    setSavedPlaces(next);
    if (result === SavePlaceResult.SAVED_NOT_PERSISTED) {
      notify.info(PlaceResultMessages.CLEAR_NOT_PERSISTED);
    }
  }, []);

  return { savedPlaces, clearPlace };
}
