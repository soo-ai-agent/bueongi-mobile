import { PlaceSearchMode } from "../../common/enums/navigation";
import type { PlaceSearchParams } from "../../common/types/navigationTypes";
import type { NativeDestination } from "../../common/types/types";
import { searchPlaces } from "../api/places";
import { PlaceSearchLabel, PlaceSearchStatus, savePlaceholderOf } from "../enums/placeSearch";
import { placeKeyOf } from "../lib/placeKey";
import type { PlaceResponseDto } from "../types/dto";
import type { PlaceSearchModeView } from "../types/place";

const MIN_KEYWORD_LENGTH_WORTH_API_CALL: number = 2;

export interface PlaceSearchProgress {
  keyword: string;
  searchedKeyword: string;
  resultCount: number;
  isSearching: boolean;
  hasSearchFailed: boolean;
  isSearchUnavailable: boolean;
}

export function isKeywordSearchable(keyword: string): boolean {
  return keyword.length >= MIN_KEYWORD_LENGTH_WORTH_API_CALL;
}

export function judgePlaceSearchStatus(progress: PlaceSearchProgress): PlaceSearchStatus {
  if (!isKeywordSearchable(progress.keyword)) {
    return PlaceSearchStatus.KEYWORD_TOO_SHORT;
  }
  if (progress.keyword !== progress.searchedKeyword) {
    return PlaceSearchStatus.SEARCHING;
  }
  if (progress.resultCount > 0) {
    return PlaceSearchStatus.FOUND;
  }
  if (progress.isSearching) {
    return PlaceSearchStatus.SEARCHING;
  }
  if (progress.isSearchUnavailable) {
    return PlaceSearchStatus.UNAVAILABLE;
  }
  if (progress.hasSearchFailed) {
    return PlaceSearchStatus.FAILED;
  }
  return PlaceSearchStatus.NOT_FOUND;
}

export async function searchPlaceList(keyword: string, signal: AbortSignal): Promise<NativeDestination[]> {
  const dtos: PlaceResponseDto[] = await searchPlaces(keyword, signal);
  const seen: Set<string> = new Set<string>();
  const places: NativeDestination[] = [];
  for (const dto of dtos) {
    const key: string = placeKeyOf(dto);
    if (seen.has(key)) {
      continue;
    }
    seen.add(key);
    places.push({ name: dto.name, address: dto.address, lat: dto.lat, lng: dto.lng });
  }
  return places;
}

export function placeSearchModeViewOf(params: PlaceSearchParams): PlaceSearchModeView {
  switch (params.mode) {
    case PlaceSearchMode.ORIGIN:
      return {
        placeholder: PlaceSearchLabel.ORIGIN_PLACEHOLDER, saveLabel: "", isSavingPlace: false, initialKeyword: ""
      };
    case PlaceSearchMode.SAVE_AS:
      return {
        placeholder: savePlaceholderOf(params.label), saveLabel: params.label, isSavingPlace: true, initialKeyword: ""
      };
    case PlaceSearchMode.DESTINATION:
      return {
        placeholder: PlaceSearchLabel.DESTINATION_PLACEHOLDER, saveLabel: "", isSavingPlace: false,
        initialKeyword: params.keyword
      };
    default: {
      const unhandled: never = params;
      return unhandled;
    }
  }
}
