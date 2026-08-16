import { useEffect, useState } from "react";
import { searchPlaces } from "../../api/place/places";
import type { NativeDestination } from "../../types/common/types";
const SEARCH_DEBOUNCE_MS: number = 300;

export interface PlaceSearchState {
  results: NativeDestination[];
  searching: boolean;
  problem: boolean;
  retry: () => void;
}
export function usePlaceSearch(keyword: string): PlaceSearchState {
  const [results, setResults] = useState<NativeDestination[]>([]);
  const [searching, setSearching] = useState(false);
  const [problem, setProblem] = useState(false);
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
          console.warn("[장소검색 실패]", error);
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
