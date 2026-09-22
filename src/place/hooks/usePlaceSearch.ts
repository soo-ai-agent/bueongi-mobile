import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { searchPlaces } from "../api/places";
import type { NativeDestination } from "../../common/types/types";
const SEARCH_DEBOUNCE_MS: number = 300;

export interface PlaceSearchState {
  results: NativeDestination[];
  searching: boolean;
  problem: boolean;
  retry: () => void;
}
export function usePlaceSearch(keyword: string): PlaceSearchState {
  const trimmed: string = keyword.trim();
  // 타자마다 요청하지 않는다 — 멈춘 뒤 300ms 지난 키워드만 질의로 넘긴다.
  const [debounced, setDebounced] = useState(trimmed);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(trimmed), SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [trimmed]);

  const { data, isFetching, isError, refetch } = useQuery({
    queryKey: ["places", debounced],
    queryFn: ({ signal }) => searchPlaces(debounced, signal),
    enabled: debounced !== "",
  });

  if (!trimmed) {
    return { results: [], searching: false, problem: false, retry: () => {} };
  }
  return {
    results: data ?? [],
    // 디바운스 대기 중에도 화면은 "찾는 중"이어야 한다 — 빈 결과가 먼저 깜빡이지 않게.
    searching: isFetching || debounced !== trimmed,
    problem: isError,
    retry: () => void refetch(),
  };
}
