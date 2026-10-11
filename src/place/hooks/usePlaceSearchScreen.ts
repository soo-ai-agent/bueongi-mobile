import { useEffect, useState } from "react";
import { PlaceResultMessages, SavePlaceResult } from "../enums/place";
import { loadRecentDestinations, setSlotPlace, setSelectedDestination } from "../api/placeStorage";
import { notify } from "../../common/lib/notify";
import { usePlaceSearch } from "./usePlaceSearch";
import { type LatLng, type NativeDestination } from "../../common/types/types";

export interface PlaceSearchNavigation {
  goToRouteComparisonWithOrigin: (origin: LatLng) => void;
  goToConfirmLocation: (destination: NativeDestination) => void;
  goBack: () => void;
}

export interface PlaceSearchScreenState {
  keyword: string;
  trimmed: string;
  changeKeyword: (value: string) => void;
  placeholder: string;
  saveLabel: string;
  results: NativeDestination[];
  recents: NativeDestination[];
  searching: boolean;
  problem: boolean;
  unavailable: boolean;
  retry: () => void;
  selectPlace: (place: NativeDestination) => Promise<void>;
}

export function usePlaceSearchScreen(
  params: {
    saveAs?: { slotId: string; label: string }; asOrigin: boolean; initialKeyword: string
  },
  navigation: PlaceSearchNavigation,
): PlaceSearchScreenState {
  const { saveAs, asOrigin, initialKeyword } = params;
  const saveLabel: string = saveAs ? saveAs.label : "";
  let placeholder: string = "장소, 버스, 지하철역 검색";
  if (asOrigin) {
    placeholder = "출발지로 지정할 장소 검색";
  } else if (saveLabel) {
    placeholder = `${saveLabel}(으)로 등록할 장소 검색`;
  }
  const [keyword, setKeyword] = useState(initialKeyword);

  useEffect(() => {
    setKeyword(initialKeyword);
  }, [initialKeyword]);

  const [recents, setRecents] = useState<NativeDestination[]>([]);
  const trimmed: string = keyword.trim();
  const { results, searching, problem, unavailable, retry } = usePlaceSearch(keyword);

  useEffect(() => {
    let active: boolean = true;
    void loadRecentDestinations().then((loaded) => {
      if (active) {
        setRecents(loaded);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const selectPlace = async (place: NativeDestination): Promise<void> => {
    if (asOrigin) {
      navigation.goToRouteComparisonWithOrigin({ lat: place.lat, lng: place.lng });
      return;
    }
    if (saveAs) {
      const { result } = await setSlotPlace(saveAs.slotId, place);
      if (result === SavePlaceResult.SAVED_NOT_PERSISTED) {
        notify.info(PlaceResultMessages.SAVE_FAILED);
      }
      navigation.goBack();
      return;
    }
    await setSelectedDestination(place);
    navigation.goToConfirmLocation(place);
  };

  return {
    keyword, trimmed, changeKeyword: setKeyword, placeholder, saveLabel,
    results, recents, searching, problem, unavailable, retry, selectPlace
  };
}
