import { PlaceSearchStatus } from "../enums/placeSearch";

export interface PlaceSearchProgress {
  resultCount: number;
  isSearching: boolean;
  hasSearchFailed: boolean;
  isSearchUnavailable: boolean;
}

export function judgePlaceSearchStatus(progress: PlaceSearchProgress): PlaceSearchStatus {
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

export function searchPlaceholderOf(isOriginSearch: boolean, saveLabel: string): string {
  if (isOriginSearch) {
    return "출발지로 지정할 장소 검색";
  }
  if (saveLabel !== "") {
    return `${saveLabel}(으)로 등록할 장소 검색`;
  }
  return "장소, 버스, 지하철역 검색";
}
