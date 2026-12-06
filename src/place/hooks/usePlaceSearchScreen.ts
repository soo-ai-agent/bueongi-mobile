import type { NativeDestination } from "../../common/types/types";
import type { PlaceSearchParams } from "../../common/types/navigationTypes";
import { PlaceSearchMode } from "../../common/enums/navigation";
import { PlaceSearchStatus } from "../enums/placeSearch";
import { searchPlaceholderOf } from "../services/placeSearch";
import { selectSearchedPlace, type PlaceSelectionNavigation } from "../services/placeSelection";
import { usePlaceSearch, type PlaceSearch } from "./usePlaceSearch";
import { useRecentDestinations } from "./useRecentDestinations";
import { useSearchKeyword, type SearchKeyword } from "./useSearchKeyword";

export interface PlaceSearchScreenState {
  keyword: string;
  changeKeyword: (keyword: string) => void;
  clearKeyword: () => void;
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
  const saveLabel: string = params.mode === PlaceSearchMode.SAVE_AS ? params.label : "";
  const initialKeyword: string = params.mode === PlaceSearchMode.DESTINATION ? params.keyword : "";

  const { keyword, changeKeyword }: SearchKeyword = useSearchKeyword(initialKeyword);
  const trimmedKeyword: string = keyword.trim();
  const { results, searchStatus, retry }: PlaceSearch = usePlaceSearch(trimmedKeyword);
  const recents: NativeDestination[] = useRecentDestinations();
  const clearKeyword = (): void => changeKeyword("");
  const selectPlace = (place: NativeDestination): Promise<void> => selectSearchedPlace(place, params, navigation);

  return {
    keyword,
    changeKeyword,
    clearKeyword,
    canClearKeyword: keyword.length > 0,
    trimmedKeyword,
    placeholder: searchPlaceholderOf(params),
    saveLabel,
    isSavingPlace: params.mode === PlaceSearchMode.SAVE_AS,
    recents,
    results,
    searchStatus,
    retry,
    selectPlace,
  };
}
