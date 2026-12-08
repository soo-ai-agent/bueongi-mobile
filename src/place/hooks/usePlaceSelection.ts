import { useRef } from "react";
import type { RefObject } from "react";
import type { NativeDestination } from "../../common/types/types";
import type { PlaceSearchParams } from "../../common/types/navigationTypes";
import { selectSearchedPlace, type PlaceSelectionNavigation } from "../services/placeSelection";

/**
 * 검색 결과에서 장소를 고르면 한 번만 처리합니다.
 *
 * @param params 장소 검색 화면의 인자
 * @param navigation 화면 이동 함수
 * @returns 장소를 고르는 함수
 */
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
