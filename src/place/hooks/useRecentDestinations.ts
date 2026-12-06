import { useCallback, useState } from "react";
import { useFocusEffect } from "@react-navigation/native";
import { loadRecentDestinations } from "../api/placeStorage";
import { recentPlacesOf } from "../services/recentDestinations";
import type { RecentDestination, RecentPlace } from "../types/place";

export function useRecentDestinations(): RecentPlace[] {
  const [recents, setRecents] = useState<RecentPlace[]>([]);

  useFocusEffect(
    useCallback(() => {
      let isActive: boolean = true;
      void loadRecentDestinations().then((loaded: RecentDestination[]): void => {
        if (isActive) {
          setRecents(recentPlacesOf(loaded, Date.now()));
        }
      });
      return () => {
        isActive = false;
      };
    }, []),
  );

  return recents;
}
