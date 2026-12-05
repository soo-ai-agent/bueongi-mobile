import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { PlaceSearchUnavailableError, searchPlaces } from "../api/places";
import { PlaceSearchStatus } from "../enums/placeSearch";
import { judgePlaceSearchStatus } from "../services/placeSearch";

const SEARCH_DEBOUNCE_MS = 500;

/** 1자 검색은 결과가 너무 넓어 외부 API 호출만 낭비한다. */
const SEARCH_MIN_LENGTH = 2;

export function usePlaceSearch(keyword: string) {
  const trimmed = keyword.trim();
  const [debounced, setDebounced] = useState(trimmed);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(trimmed), SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [trimmed]);

  const { data, isFetching, isError, error, refetch } = useQuery({
    queryKey: ["places", debounced],
    queryFn: ({ signal }) => searchPlaces(debounced, signal),
    enabled: debounced.length >= SEARCH_MIN_LENGTH,
  });

  if (trimmed.length < SEARCH_MIN_LENGTH) {
    return { results: [], searchStatus: PlaceSearchStatus.NOT_FOUND, retry: () => {} };
  }
  const results = data ?? [];
  const searchStatus = judgePlaceSearchStatus({
    resultCount: results.length,
    isSearching: isFetching || debounced !== trimmed,
    hasSearchFailed: isError,
    isSearchUnavailable: error instanceof PlaceSearchUnavailableError,
  });
  return { results, searchStatus, retry: () => void refetch() };
}
