import { useEffect } from "react";

export function useStartupReady(
  isReady: boolean,
  shouldAskLocation: boolean,
  onReady: (shouldAskLocation: boolean) => void
): void {
  useEffect(() => {
    if (isReady) {
      onReady(shouldAskLocation);
    }
  }, [isReady, shouldAskLocation, onReady]);
}
