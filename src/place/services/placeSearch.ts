import { PlaceSearchMode } from "../../common/enums/navigation";
import type { PlaceSearchParams } from "../../common/types/navigationTypes";
import { PlaceSearchLabel, PlaceSearchStatus, savePlaceholderOf } from "../enums/placeSearch";

export const MIN_KEYWORD_LENGTH_WORTH_API_CALL: number = 2;

export interface PlaceSearchProgress {
  keywordLength: number;
  resultCount: number;
  isSearching: boolean;
  hasSearchFailed: boolean;
  isSearchUnavailable: boolean;
}

export function judgePlaceSearchStatus(progress: PlaceSearchProgress): PlaceSearchStatus {
  if (progress.keywordLength < MIN_KEYWORD_LENGTH_WORTH_API_CALL) {
    return PlaceSearchStatus.KEYWORD_TOO_SHORT;
  }
  if (progress.resultCount > 0) {
    return PlaceSearchStatus.FOUND;
  }
  if (progress.isSearchUnavailable) {
    return PlaceSearchStatus.UNAVAILABLE;
  }
  if (progress.hasSearchFailed) {
    return PlaceSearchStatus.FAILED;
  }
  if (progress.isSearching) {
    return PlaceSearchStatus.SEARCHING;
  }
  return PlaceSearchStatus.NOT_FOUND;
}

export function searchPlaceholderOf(params: PlaceSearchParams): string {
  switch (params.mode) {
    case PlaceSearchMode.ORIGIN:
      return PlaceSearchLabel.ORIGIN_PLACEHOLDER;
    case PlaceSearchMode.SAVE_AS:
      return savePlaceholderOf(params.label);
    case PlaceSearchMode.DESTINATION:
      return PlaceSearchLabel.DESTINATION_PLACEHOLDER;
    default: {
      const unhandled: never = params;
      return unhandled;
    }
  }
}
