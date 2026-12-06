import { useRef } from "react";
import type { RefObject } from "react";
import type { NativeDestination } from "../../common/types/types";
import type { PlaceSearchParams } from "../../common/types/navigationTypes";
import { selectSearchedPlace, type PlaceSelectionNavigation } from "../services/placeSelection";

export function usePlaceSelection(
  params: PlaceSearchParams,
  navigation: PlaceSelectionNavigation,
): (place: NativeDestination) => Promise<void> {
  const isSelectingRef: RefObject<boolean> = useRef<boolean>(false);

  return async (place: NativeDestination): Promise<void> => {
    if (isSelectingRef.current) {
      return;
    }
    isSelectingRef.current = true;
    try {
      await selectSearchedPlace(place, params, navigation);
    } finally {
      isSelectingRef.current = false;
    }
  };
}
