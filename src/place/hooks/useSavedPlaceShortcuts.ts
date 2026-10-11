import { useCallback, useState } from "react";
import { useFocusEffect } from "@react-navigation/native";
import { loadSavedPlaceSlots, setSelectedDestination } from "../api/placeStorage";
import type { SavedPlace, SavedPlaceSlot } from "../types/place";

export interface SavedPlaceShortcuts {
  shortcuts: SavedPlaceSlot[];
  selectShortcut: (shortcut: SavedPlaceSlot) => Promise<void>;
}

// 장소가 등록된 슬롯만 바로가기로 쓴다. 화면에 돌아올 때마다 다시 읽는다.
export function useSavedPlaceShortcuts(onSelected: (place: SavedPlace) => void): SavedPlaceShortcuts {
  const [shortcuts, setShortcuts] = useState<SavedPlaceSlot[]>([]);

  useFocusEffect(
    useCallback(() => {
      let active: boolean = true;
      void loadSavedPlaceSlots().then((slots) => {
        if (active) {
          setShortcuts(slots.filter((slot) => slot.place.address !== ""));
        }
      });
      return () => {
        active = false;
      };
    }, []),
  );

  const selectShortcut = async (shortcut: SavedPlaceSlot): Promise<void> => {
    await setSelectedDestination(shortcut.place);
    onSelected(shortcut.place);
  };

  return { shortcuts, selectShortcut };
}
