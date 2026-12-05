import { useCallback, useState } from "react";
import { useFocusEffect } from "@react-navigation/native";
import type { NativeDestination } from "../../common/types/types";
import { loadRecentDestinations } from "../api/placeStorage";

export function useRecentDestinations(): NativeDestination[] {
  const [recents, setRecents] = useState<NativeDestination[]>([]);

  useFocusEffect(
    useCallback(() => {
      let isActive: boolean = true;
      void loadRecentDestinations().then((loaded) => {
        if (isActive) {
          setRecents(loaded);
        }
      });
      return () => {
        isActive = false;
      };
    }, []),
  );

  return recents;
}
