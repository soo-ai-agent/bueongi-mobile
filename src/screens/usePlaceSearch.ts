import { useEffect, useState } from 'react';
import { searchPlaces } from '../api/places';
import type { NativeDestination } from '../types';

/** 타이핑마다 백엔드를 때리지 않도록 하는 검색 디바운스(ms). */
const SEARCH_DEBOUNCE_MS: number = 300;

export interface PlaceSearchState {
  results: NativeDestination[];
  searching: boolean;
  /** true = 실검색이 막힘(에러 상태 + 재시도 안내), false = 정상/단순 무결과. */
  problem: boolean;
  /** 재시도 — 같은 키워드로 검색을 다시 태운다. */
  retry: () => void;
}

/**
 * 장소검색 유스케이스 훅 — 키워드 디바운스 + 백엔드 검색 호출 + 이전 요청 취소를 담당한다.
 * UI(PlaceSearchScreen)는 결과·로딩·문제 상태만 읽고, 검색 호출(api/places)은 여기로 내렸다.
 */
export function usePlaceSearch(keyword: string): PlaceSearchState {
  const [results, setResults] = useState<NativeDestination[]>([]);
  const [searching, setSearching] = useState(false);
  const [problem, setProblem] = useState(false);
  // 재시도 트리거 — 값이 바뀌면 검색 effect가 다시 실행된다.
  const [retryNonce, setRetryNonce] = useState(0);

  const trimmed: string = keyword.trim();

  useEffect(() => {
    if (!trimmed) {
      setResults([]);
      setProblem(false);
      setSearching(false);
      return;
    }

    const controller: AbortController = new AbortController();
    let active: boolean = true;
    setSearching(true);
    setProblem(false);

    // 모바일 타이핑마다 백엔드를 때리지 않도록 디바운스 + 이전 요청 취소.
    const timer: NodeJS.Timeout = setTimeout(() => {
      searchPlaces(keyword, controller.signal)
        .then((found) => {
          if (!active) {
            return;
          }
          setResults(found);
          setProblem(false);
        })
        .catch((error) => {
          if (!active || controller.signal.aborted) {
            return;
          }
          console.warn('[장소검색 실패]', error);
          setResults([]);
          setProblem(true);
        })
        .finally(() => {
          if (active) {
            setSearching(false);
          }
        });
    }, SEARCH_DEBOUNCE_MS);

    return () => {
      active = false;
      controller.abort();
      clearTimeout(timer);
    };
  }, [keyword, trimmed, retryNonce]);

  const retry = (): void => setRetryNonce((n) => n + 1);

  return { results, searching, problem, retry };
}
