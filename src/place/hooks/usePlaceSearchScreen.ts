import type { LatLng, NativeDestination } from "../../common/types/types";
import { PlaceSearchStatus } from "../enums/placeSearch";
import { searchPlaceholderOf } from "../services/placeSearch";
import { usePlaceSearch } from "./usePlaceSearch";
import type { PlaceSearch } from "./usePlaceSearch";
import { useRecentDestinations } from "./useRecentDestinations";
import { useSearchKeyword } from "./useSearchKeyword";
import type { SearchKeyword } from "./useSearchKeyword";
import { useSelectPlace } from "./useSelectPlace";
import type { SaveAsTarget } from "./useSelectPlace";

interface PlaceSearchParams {
  saveAs?: SaveAsTarget;
  isOriginSearch?: boolean;
  currentOrigin?: LatLng;
  keyword?: string;
}

interface PlaceSearchNavigation {
  goToRouteComparisonWithOrigin: (origin: LatLng) => void;
  goToConfirmLocation: (destination: NativeDestination) => void;
  goToConfirmLocationWithOrigin: (destination: NativeDestination, origin: LatLng) => void;
  goBack: () => void;
}

export interface PlaceSearchScreenState {
  keyword: string;
  changeKeyword: (keyword: string) => void;
  trimmedKeyword: string;
  isKeywordBlank: boolean;
  placeholder: string;
  saveLabel: string;
  recents: NativeDestination[];
  results: NativeDestination[];
  searchStatus: PlaceSearchStatus;
  retry: () => void;
  selectPlace: (place: NativeDestination) => Promise<void>;
}

export function usePlaceSearchScreen(
  params: PlaceSearchParams | undefined,
  navigation: PlaceSearchNavigation,
): PlaceSearchScreenState {
  const currentOrigin: LatLng | undefined = params?.currentOrigin;
  const saveAs: SaveAsTarget | undefined = params?.saveAs;
  const isOriginSearch: boolean = Boolean(params?.isOriginSearch);
  const saveLabel: string = saveAs?.label ?? "";

  const { keyword, changeKeyword }: SearchKeyword = useSearchKeyword(params?.keyword ?? "");
  const trimmedKeyword: string = keyword.trim();
  const { results, searchStatus, retry }: PlaceSearch = usePlaceSearch(trimmedKeyword);
  const recents: NativeDestination[] = useRecentDestinations();
  const selectPlace: (place: NativeDestination) => Promise<void> = useSelectPlace(
    { saveAs, isOriginSearch },
    {
      goToRouteComparisonWithOrigin: navigation.goToRouteComparisonWithOrigin,
      goToConfirmLocation: (destination) => {
        if (currentOrigin) {
          navigation.goToConfirmLocationWithOrigin(destination, currentOrigin);
        } else {
          navigation.goToConfirmLocation(destination);
        }
      },
      goBack: navigation.goBack,
    },
  );

  return {
    keyword, changeKeyword, trimmedKeyword, isKeywordBlank: trimmedKeyword === "",
    placeholder: searchPlaceholderOf(isOriginSearch, saveLabel), saveLabel, recents, results, searchStatus, retry,
    selectPlace
  };
}
