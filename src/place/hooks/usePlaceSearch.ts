import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { PlaceSearchUnavailableError, searchPlaces } from "../api/places";
import type { NativeDestination } from "../../common/types/types";
const SEARCH_DEBOUNCE_MS: number = 300;

export interface PlaceSearchState {
  results: NativeDestination[];
  searching: boolean;
  problem: boolean;
  unavailable: boolean;
  retry: () => void;
}
export function usePlaceSearch(keyword: string): PlaceSearchState {
  const trimmed: string = keyword.trim();
  const [debounced, setDebounced] = useState(trimmed);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(trimmed), SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [trimmed]);

  const { data, isFetching, isError, error, refetch } = useQuery({
    queryKey: ["places", debounced],
    queryFn: ({ signal }) => searchPlaces(debounced, signal),
    enabled: debounced !== "",
  });

  if (!trimmed) {
    return { results: [], searching: false, problem: false, unavailable: false, retry: () => {} };
  }
  return {
    results: data ?? [],
    searching: isFetching || debounced !== trimmed,
    problem: isError,
    unavailable: error instanceof PlaceSearchUnavailableError,
    retry: () => void refetch(),
  };
}
