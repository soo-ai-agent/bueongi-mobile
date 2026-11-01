import { useEffect, useState } from "react";
import { commitRecentDestination, loadSelectedDestination, setSelectedDestination } from "../api/placeStorage";
import type { NativeDestination } from "../../common/types/types";

export interface SelectedDestination {
  destination: NativeDestination | undefined;
  commitRecent: (destination: NativeDestination) => Promise<void>;
  clearSelected: () => Promise<void>;
}

/** 파라미터로 목적지가 안 오면 마지막으로 고른 목적지를 기기에서 읽는다. */
export function useSelectedDestination(paramDestination: NativeDestination | undefined): SelectedDestination {
  const [destination, setDestination] = useState<NativeDestination | undefined>(paramDestination);

  useEffect(() => {
    if (paramDestination) {
      setDestination(paramDestination);
      return;
    }
    let isActive: boolean = true;
    void loadSelectedDestination().then((loaded) => {
      if (isActive && loaded) {
        setDestination(loaded);
      }
    });
    return () => {
      isActive = false;
    };
  }, [paramDestination]);

  const clearSelected = async (): Promise<void> => {
    await setSelectedDestination();
  };

  return { destination, commitRecent: commitRecentDestination, clearSelected };
}
