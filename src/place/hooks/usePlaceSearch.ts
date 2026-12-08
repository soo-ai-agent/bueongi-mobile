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
  const [searchedKeyword, setSearchedKeyword] = useState<string>(trimmedKeyword);
  useEffect(() => {
    const searchTyped = (): void => setSearchedKeyword(trimmedKeyword);
    const timer: ReturnType<typeof setTimeout> = setTimeout(searchTyped, SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [trimmedKeyword]);

  const { data, isFetching, isError, error, refetch }: UseQueryResult<NativeDestination[], Error> = useQuery({
    queryKey: ["places", searchedKeyword],
    queryFn: ({ signal }: QueryFunctionContext) => searchPlaceList(searchedKeyword, signal),
    enabled: isKeywordSearchable(searchedKeyword),
  });

  const results: NativeDestination[] = data ?? [];
  const isSearchUnavailable: boolean = error instanceof PlaceSearchUnavailableError;
  const searchStatus: PlaceSearchStatus = judgePlaceSearchStatus({
    keyword: trimmedKeyword,
    searchedKeyword,
    resultCount: results.length,
    isSearching: isFetching,
    hasSearchFailed: isError,
    isSearchUnavailable,
  });

  const retry = (): void => {
    void refetch();
  };
  const searchNow = (): void => setSearchedKeyword(trimmedKeyword);

  return { results, searchStatus, retry, searchNow };
}
