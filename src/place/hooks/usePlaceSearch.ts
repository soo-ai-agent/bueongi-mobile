import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import type { QueryFunctionContext, UseQueryResult } from "@tanstack/react-query";
import type { NativeDestination } from "../../common/types/types";
import { PlaceSearchUnavailableError, searchPlaces } from "../api/places";
import { PlaceSearchStatus } from "../enums/placeSearch";
import { judgePlaceSearchStatus } from "../services/placeSearch";

const SEARCH_DEBOUNCE_MS: number = 500;

const MIN_KEYWORD_LENGTH_WORTH_API_CALL: number = 2;

export interface PlaceSearch {
  results: NativeDestination[];
  searchStatus: PlaceSearchStatus;
  retry: () => void;
}

export function usePlaceSearch(trimmedKeyword: string): PlaceSearch {
  const [debounced, setDebounced] = useState<string>(trimmedKeyword);
  useEffect(() => {
    const timer: ReturnType<typeof setTimeout> = setTimeout(() => setDebounced(trimmedKeyword), SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [trimmedKeyword]);

  const { data, isFetching, isError, error, refetch }: UseQueryResult<NativeDestination[], Error> = useQuery({
    queryKey: ["places", debounced],
    queryFn: ({ signal }: QueryFunctionContext) => searchPlaces(debounced, signal),
    enabled: debounced.length >= MIN_KEYWORD_LENGTH_WORTH_API_CALL,
  });

  if (trimmedKeyword.length < MIN_KEYWORD_LENGTH_WORTH_API_CALL) {
    return { results: [], searchStatus: PlaceSearchStatus.NOT_FOUND, retry: () => {} };
  }
  const results: NativeDestination[] = data ?? [];
  const searchStatus: PlaceSearchStatus = judgePlaceSearchStatus({
    resultCount: results.length,
    isSearching: isFetching || debounced !== trimmedKeyword,
    hasSearchFailed: isError,
    isSearchUnavailable: error instanceof PlaceSearchUnavailableError,
  });
  return { results, searchStatus, retry: () => void refetch() };
}
