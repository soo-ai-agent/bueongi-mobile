import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import type { QueryFunctionContext, UseQueryResult } from "@tanstack/react-query";
import type { NativeDestination } from "../../common/types/types";
import { PlaceSearchUnavailableError } from "../api/places";
import { PlaceSearchStatus } from "../enums/placeSearch";
import { isKeywordSearchable, judgePlaceSearchStatus, searchPlaceList } from "../services/placeSearch";

const SEARCH_DEBOUNCE_MS: number = 500;

export interface PlaceSearch {
  results: NativeDestination[];
  searchStatus: PlaceSearchStatus;
  retry: () => void;
  searchNow: () => void;
}

/**
 * 검색어 입력이 멈추면 장소를 검색합니다.
 *
 * @param trimmedKeyword 공백을 뺀 검색어
 * @returns 검색 결과, 검색 상태와 다시 시도, 바로 검색 함수
 */
export function usePlaceSearch(trimmedKeyword: string): PlaceSearch {
  const [debounced, setDebounced] = useState<string>(trimmedKeyword);
  useEffect(() => {
    const timer: ReturnType<typeof setTimeout> = setTimeout(() => setDebounced(trimmedKeyword), SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [trimmedKeyword]);

  const { data, isFetching, isError, error, refetch }: UseQueryResult<NativeDestination[], Error> = useQuery({
    queryKey: ["places", debounced],
    queryFn: ({ signal }: QueryFunctionContext) => searchPlaceList(debounced, signal),
    enabled: isKeywordSearchable(debounced),
  });

  const results: NativeDestination[] = data ?? [];
  const searchStatus: PlaceSearchStatus = judgePlaceSearchStatus({
    keyword: trimmedKeyword,
    searchedKeyword: debounced,
    resultCount: results.length,
    isSearching: isFetching,
    hasSearchFailed: isError,
    isSearchUnavailable: error instanceof PlaceSearchUnavailableError,
  });
  return { results, searchStatus, retry: () => void refetch(), searchNow: () => setDebounced(trimmedKeyword) };
}
