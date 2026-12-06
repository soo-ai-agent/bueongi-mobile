import { useEffect, useMemo, useState } from "react";
import { clearSelectedDestination, loadSelectedDestination } from "../api/placeStorage";
import { commitRecentDestination } from "../services/savedPlaces";
import type { NativeDestination } from "../../common/types/types";
import { NO_DESTINATION } from "../lib/destinationSelection";
import type { DestinationSelection } from "../types/place";

export interface SelectedDestination {
  destination: DestinationSelection;
  commitRecent: (destination: NativeDestination) => Promise<void>;
  clearSelected: () => Promise<void>;
}

export function useSelectedDestination(paramDestination: NativeDestination | undefined): SelectedDestination {
  const [storedDestination, setStoredDestination] = useState<DestinationSelection>(NO_DESTINATION);
  const hasParamDestination: boolean = paramDestination !== undefined;

  useEffect(() => {
    if (hasParamDestination) {
      return;
    }
    let isActive: boolean = true;
    void loadSelectedDestination().then((loaded) => {
      if (isActive && loaded.isSelected) {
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

  const destination: DestinationSelection = useMemo<DestinationSelection>((): DestinationSelection => {
    if (paramDestination) {
      return { isSelected: true, destination: paramDestination };
    }
    return storedDestination;
  }, [paramDestination, storedDestination]);

  return { destination, commitRecent: commitRecentDestination, clearSelected };
}
