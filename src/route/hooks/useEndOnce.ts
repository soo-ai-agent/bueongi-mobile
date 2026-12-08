import { useCallback, useRef } from "react";
import type { RefObject } from "react";

export type EndOnce = (onEnded: () => void) => void;

/**
 * 안내 종료를 한 번만 실행하게 합니다.
 *
 * @param endShareSession 공유를 끝내는 함수
 * @returns 종료를 한 번만 실행하는 함수
 */
export function useEndOnce(endShareSession: () => void): EndOnce {
  const hasEndedRef: RefObject<boolean> = useRef<boolean>(false);

  return useCallback((onEnded: () => void): void => {
    if (hasEndedRef.current) {
      return;
    }
    hasEndedRef.current = true;
    endShareSession();
    onEnded();
  }, [endShareSession]);
}
