import { useCallback, useEffect, useRef } from "react";
import type { RefObject } from "react";
import { showInterstitial } from "../lib/interstitial";
import type { EndOnce } from "./useEndOnce";

export interface NavigationExit {
  exit: () => void;
}

export function useNavigationExit(endOnce: EndOnce, goHome: () => void): NavigationExit {
  const goHomeRef: RefObject<() => void> = useRef<() => void>(goHome);

  useEffect(() => {
    goHomeRef.current = goHome;
  }, [goHome]);

  const exit: () => void = useCallback((): void => {
    endOnce(() => {
      showInterstitial();
      goHomeRef.current();
    });
  }, [endOnce]);

  return { exit };
}
