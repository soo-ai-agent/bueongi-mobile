import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { PlaceSearchUnavailableError, searchPlaces } from "../api/places";
import type { NativeDestination } from "../../common/types/types";
const SEARCH_DEBOUNCE_MS: number = 500;

/** 1자 검색은 결과가 너무 넓어 외부 API 호출만 낭비한다. */
const SEARCH_MIN_LENGTH: number = 2;

interface PlaceSearchState {
  results: NativeDestination[];
  isSearching: boolean;
  hasSearchFailed: boolean;
  isSearchUnavailable: boolean;
  retry: () => void;
}
export function usePlaceSearch(keyword: string): PlaceSearchState {
  const trimmed: string = keyword.trim();
  const [debounced, setDebounced] = useState(trimmed);
  useEffect(() => {
    const timer: NodeJS.Timeout = setTimeout(() => setDebounced(trimmed), SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [trimmed]);

  const { data, isFetching, isError, error, refetch } = useQuery({
    queryKey: ["places", debounced],
    queryFn: ({ signal }) => searchPlaces(debounced, signal),
    enabled: debounced.length >= SEARCH_MIN_LENGTH,
  });

  if (trimmed.length < SEARCH_MIN_LENGTH) {
    return { results: [], isSearching: false, hasSearchFailed: false, isSearchUnavailable: false, retry: () => {} };
  }
  return {
    results: data ?? [],
    isSearching: isFetching || debounced !== trimmed,
    hasSearchFailed: isError,
    isSearchUnavailable: error instanceof PlaceSearchUnavailableError,
    retry: () => void refetch(),
  };
}
