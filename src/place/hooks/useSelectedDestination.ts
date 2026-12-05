import { useEffect, useState } from "react";
import { clearSelectedDestination, commitRecentDestination, loadSelectedDestination } from "../api/placeStorage";
import type { NativeDestination } from "../../common/types/types";

export interface SelectedDestination {
  destination: NativeDestination | undefined;
  commitRecent: (destination: NativeDestination) => Promise<void>;
  clearSelected: () => Promise<void>;
}

export function useSelectedDestination(paramDestination: NativeDestination | undefined): SelectedDestination {
  const [destination, setDestination] = useState(paramDestination);

  useEffect(() => {
    if (paramDestination) {
      setDestination(paramDestination);
      return;
    }
    let isActive = true;
    void loadSelectedDestination().then((loaded) => {
      if (isActive && loaded) {
        setDestination(loaded);
      }
    });
    return () => {
      isActive = false;
    };
  }, [paramDestination]);

  const clearSelected = async () => {
    await clearSelectedDestination();
  };

  return { destination, commitRecent: commitRecentDestination, clearSelected };
}
