import { useCallback, useEffect, useRef } from "react";
import type { RefObject } from "react";
import { showInterstitial } from "../lib/interstitial";
import type { EndOnce } from "./useEndOnce";

export interface NavigationExit {
  exit: () => void;
}

/**
 * 안내를 끝내고 전면 광고를 보여 준 뒤 홈으로 갑니다.
 *
 * @param endOnce 안내 종료를 한 번만 실행하는 함수
 * @param goHome 홈으로 이동하는 함수
 * @returns 안내 종료 함수
 */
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
