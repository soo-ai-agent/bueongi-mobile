import { PlaceSearchMode } from "../../common/enums/navigation";
import type { PlaceSearchParameters } from "../../common/types/navigationTypes";
import { UserLocationStatus } from "../../common/enums/location";
import type { NativeDestination, UserLocation } from "../../common/types/types";
import { getMetersBetween } from "../../common/utils/geography";
import { makeDistanceText } from "../../route/services/routeProgress";
import { findPlaces } from "../api/places";
import { PlaceSearchLabel, PlaceSearchStatus } from "../enums/placeSearch";
import { getPlaceKey } from "../../common/lib/placeKey";
import type { PlaceResponseDto } from "../types/dto";
import type { PlaceSearchModeView } from "../types/place";

const MINIMUM_KEYWORD_LENGTH_TO_SEARCH: number = 2;

export interface PlaceSearchProgress {
  keyword: string;
  searchedKeyword: string;
  resultCount: number;
  isSearching: boolean;
  hasSearchFailed: boolean;
  isSearchDown: boolean;
}

export function canSearchKeyword(keyword: string): boolean {
  return keyword.length >= MINIMUM_KEYWORD_LENGTH_TO_SEARCH;
}

export function getPlaceSearchStatus(progress: PlaceSearchProgress): PlaceSearchStatus {
  if (!canSearchKeyword(progress.keyword)) {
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
  if (progress.isSearchDown) {
    return PlaceSearchStatus.CANNOT_USE;
  }
  if (progress.hasSearchFailed) {
    return PlaceSearchStatus.FAILED;
  }
  return PlaceSearchStatus.NOT_FOUND;
}

export async function findPlaceList(keyword: string, signal: AbortSignal): Promise<NativeDestination[]> {
  const dtos: PlaceResponseDto[] = await findPlaces(keyword, signal);

  const seen: Set<string> = new Set<string>();
  const places: NativeDestination[] = [];
  for (const dto of dtos) {
    const key: string = getPlaceKey(dto);
    if (seen.has(key)) {
      continue;
    }
    seen.add(key);
    places.push({ name: dto.name, address: dto.address, lat: dto.lat, lng: dto.lng });
  }
  return places;
}

export function getPlaceSearchModeView(parameters: PlaceSearchParameters): PlaceSearchModeView {
  switch (parameters.mode) {
    case PlaceSearchMode.ORIGIN:
      return { placeholder: PlaceSearchLabel.ORIGIN_PLACEHOLDER, initialKeyword: "" };
    case PlaceSearchMode.HOME:
      return { placeholder: PlaceSearchLabel.HOME_PLACEHOLDER, initialKeyword: "" };
    case PlaceSearchMode.DESTINATION:
      return { placeholder: PlaceSearchLabel.DESTINATION_PLACEHOLDER, initialKeyword: parameters.keyword };
    default: {
      const missed: never = parameters;
      return missed;
    }
  }
}

export function getPlaceDistance(userLocation: UserLocation, place: NativeDestination): string {
  if (userLocation.status !== UserLocationStatus.LOCATED) {
    return "";
  }

  const meters: number = getMetersBetween(userLocation.position, place);
  return makeDistanceText(meters);
}
