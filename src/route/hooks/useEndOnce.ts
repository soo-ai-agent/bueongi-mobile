import { useCallback, useRef } from "react";
import type { RefObject } from "react";

export type EndOnce = (onEnded: () => void) => void;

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
