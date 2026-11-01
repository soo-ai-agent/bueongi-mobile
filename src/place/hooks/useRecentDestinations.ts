import { useEffect, useState } from "react";
import type { NativeDestination } from "../../common/types/types";
import { loadRecentDestinations } from "../api/placeStorage";

/** 기기에 저장된 최근 목적지 목록을 불러옵니다. */
export function useRecentDestinations(): NativeDestination[] {
  const [recents, setRecents] = useState<NativeDestination[]>([]);

  useEffect(() => {
    let isActive: boolean = true;
    void loadRecentDestinations().then((loaded) => {
      if (isActive) {
        setRecents(loaded);
      }
    });
    return () => {
      isActive = false;
    };
  }, []);

  return recents;
}
