import { PlaceSearchMode } from "../../common/enums/navigation";
import type { PlaceSearchParams } from "../../common/types/navigationTypes";
import { PlaceSearchStatus } from "../enums/placeSearch";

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
      return "출발지로 지정할 장소 검색";
    case PlaceSearchMode.SAVE_AS:
      return `${params.label}(으)로 등록할 장소 검색`;
    case PlaceSearchMode.DESTINATION:
      return "장소, 버스, 지하철역 검색";
    default: {
      const unhandled: never = params;
      return unhandled;
    }
  }
}
