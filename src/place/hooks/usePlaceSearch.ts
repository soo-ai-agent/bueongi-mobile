import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import type { QueryFunctionContext, UseQueryResult } from "@tanstack/react-query";
import type { NativeDestination } from "../../common/types/types";
import { PlaceSearchUnavailableError, searchPlaces } from "../api/places";
import { PlaceSearchStatus } from "../enums/placeSearch";
import { judgePlaceSearchStatus } from "../services/placeSearch";

const SEARCH_DEBOUNCE_MS: number = 500;

/** 1자 검색은 결과가 너무 넓어 외부 API 호출만 낭비한다. */
const SEARCH_MIN_LENGTH: number = 2;

export interface PlaceSearch {
  results: NativeDestination[];
  searchStatus: PlaceSearchStatus;
  retry: () => void;
}

export function usePlaceSearch(keyword: string): PlaceSearch {
  const trimmed: string = keyword.trim();
  const [debounced, setDebounced] = useState<string>(trimmed);
  useEffect(() => {
    const timer: ReturnType<typeof setTimeout> = setTimeout(() => setDebounced(trimmed), SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [trimmed]);

  const { data, isFetching, isError, error, refetch }: UseQueryResult<NativeDestination[], Error> = useQuery({
    queryKey: ["places", debounced],
    queryFn: ({ signal }: QueryFunctionContext) => searchPlaces(debounced, signal),
    enabled: debounced.length >= SEARCH_MIN_LENGTH,
  });

  if (trimmed.length < SEARCH_MIN_LENGTH) {
    return { results: [], searchStatus: PlaceSearchStatus.NOT_FOUND, retry: () => {} };
  }
  const results: NativeDestination[] = data ?? [];
  const searchStatus: PlaceSearchStatus = judgePlaceSearchStatus({
    resultCount: results.length,
    isSearching: isFetching || debounced !== trimmed,
    hasSearchFailed: isError,
    isSearchUnavailable: error instanceof PlaceSearchUnavailableError,
  });
  return { results, searchStatus, retry: () => void refetch() };
}
