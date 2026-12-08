import { useCallback, useEffect, useRef } from "react";
import type { RefObject } from "react";
import type { EndOnce } from "./useEndOnce";

export function useArrive(endOnce: EndOnce, onArrived: () => void): () => void {
  const onArrivedRef: RefObject<() => void> = useRef<() => void>(onArrived);

  useEffect(() => {
    onArrivedRef.current = onArrived;
  }, [onArrived]);

  return useCallback((): void => {
    endOnce(() => onArrivedRef.current());
  }, [endOnce]);
}
