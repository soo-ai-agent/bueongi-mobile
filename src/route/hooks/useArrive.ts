import { useCallback, useEffect, useRef } from "react";
import type { RefObject } from "react";
import type { EndOnce } from "./useEndOnce";

/**
 * 공유를 끝내고 도착 처리를 한 번만 합니다.
 *
 * @param endOnce 안내 종료를 한 번만 실행하는 함수
 * @param onArrived 도착했을 때 부를 함수
 * @returns 도착 처리 함수
 */
export function useArrive(endOnce: EndOnce, onArrived: () => void): () => void {
  const onArrivedRef: RefObject<() => void> = useRef<() => void>(onArrived);

  useEffect(() => {
    onArrivedRef.current = onArrived;
  }, [onArrived]);

  return useCallback((): void => {
    endOnce(() => onArrivedRef.current());
  }, [endOnce]);
}
