import { useRef, useState } from "react";
import type { RefObject } from "react";
import type { NativeDestination } from "../../common/types/types";
import type { PlaceSearchParams } from "../../common/types/navigationTypes";
import { PlaceSearchStatus } from "../enums/placeSearch";
import { placeSearchModeViewOf } from "../services/placeSearch";
import { selectSearchedPlace, type PlaceSelectionNavigation } from "../services/placeSelection";
import type { PlaceSearchModeView } from "../types/place";
import { usePlaceSearch, type PlaceSearch } from "./usePlaceSearch";
import { useRecentDestinations } from "./useRecentDestinations";

export interface PlaceSearchScreenState {
  keyword: string;
  changeKeyword: (keyword: string) => void;
  clearKeyword: () => void;
  submitKeyword: () => void;
  canClearKeyword: boolean;
  trimmedKeyword: string;
  placeholder: string;
  saveLabel: string;
  isSavingPlace: boolean;
  recents: NativeDestination[];
  results: NativeDestination[];
  searchStatus: PlaceSearchStatus;
  retry: () => void;
  selectPlace: (place: NativeDestination) => Promise<void>;
}

export function usePlaceSearchScreen(
  params: PlaceSearchParams,
  navigation: PlaceSelectionNavigation,
): PlaceSearchScreenState {
  const { placeholder, saveLabel, isSavingPlace, initialKeyword }: PlaceSearchModeView = placeSearchModeViewOf(params);

  const [keyword, changeKeyword] = useState<string>(initialKeyword);
  const trimmedKeyword: string = keyword.trim();
  const { results, searchStatus, retry, searchNow }: PlaceSearch = usePlaceSearch(trimmedKeyword);
  const recents: NativeDestination[] = useRecentDestinations();
  const isSelectingRef: RefObject<boolean> = useRef<boolean>(false);
  const clearKeyword = (): void => changeKeyword("");

  const selectPlace = async (place: NativeDestination): Promise<void> => {
    if (isSelectingRef.current) {
      return;
    }
    isSelectingRef.current = true;
    try {
      await selectSearchedPlace(place, params, navigation);
    } finally {
      isSelectingRef.current = false;
    }
  };

  return {
    keyword,
    changeKeyword,
    clearKeyword,
    submitKeyword: searchNow,
    canClearKeyword: keyword.length > 0,
    trimmedKeyword,
    placeholder,
    saveLabel,
    isSavingPlace,
    recents,
    results,
    searchStatus,
    retry,
    selectPlace,
  };
}
