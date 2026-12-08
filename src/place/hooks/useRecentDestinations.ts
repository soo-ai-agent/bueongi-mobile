import type { EffectCallback } from "react";
import { useCallback, useState } from "react";
import { useFocusEffect } from "@react-navigation/native";
import { loadRecentDestinations } from "../api/placeStorage";
import { getRecentPlaces } from "../services/recentDestinations";
import type { RecentDestination, RecentPlace } from "../types/place";

/**
 * 화면이 보일 때마다 최근 목적지를 읽습니다.
 *
 * @returns 최근 목적지 목록
 */
export function useRecentDestinations(): RecentPlace[] {
  const [recents, setRecents] = useState<RecentPlace[]>([]);

  const focusEffect: EffectCallback = useCallback(() => {
    let isActive: boolean = true;
    void loadRecentDestinations().then((loaded: RecentDestination[]): void => {
      if (isActive) {
        const now: number = Date.now();
        const places: RecentPlace[] = getRecentPlaces(loaded, now);
        setRecents(places);
      }
    });
    return () => {
      isActive = false;
    };
  }, []);
  useFocusEffect(focusEffect);

  return recents;
}
