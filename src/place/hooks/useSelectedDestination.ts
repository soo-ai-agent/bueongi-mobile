import { useEffect, useState } from "react";
import { clearSelectedDestination, commitRecentDestination, loadSelectedDestination } from "../api/placeStorage";
import type { NativeDestination } from "../../common/types/types";

export interface SelectedDestination {
  destination: NativeDestination | undefined;
  commitRecent: (destination: NativeDestination) => Promise<void>;
  clearSelected: () => Promise<void>;
}

export function useSelectedDestination(paramDestination: NativeDestination | undefined): SelectedDestination {
  const [storedDestination, setStoredDestination] = useState<NativeDestination | undefined>(undefined);
  const hasParamDestination: boolean = paramDestination !== undefined;

  useEffect(() => {
    if (hasParamDestination) {
      return;
    }
    let isActive: boolean = true;
    void loadSelectedDestination().then((loaded) => {
      if (isActive && loaded) {
        setStoredDestination(loaded);
      }
    });
    return () => {
      isActive = false;
    };
  }, [hasParamDestination]);

  const clearSelected = async (): Promise<void> => {
    await clearSelectedDestination();
  };

  return { destination: paramDestination ?? storedDestination, commitRecent: commitRecentDestination, clearSelected };
}
