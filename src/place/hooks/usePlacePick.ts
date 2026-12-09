import { useRef } from "react";
import type { RefObject } from "react";
import type { NativeDestination } from "../../common/types/types";
import type { PlaceSearchParameters } from "../../common/types/navigationTypes";
import { pickSearchedPlace, type PlacePickNavigation } from "../services/placePick";

/**
 * 검색 결과에서 장소를 고르면 한 번만 처리합니다.
 *
 * @param parameters 장소 검색 화면의 인자
 * @param navigation 화면 이동 함수
 * @returns 장소를 고르는 함수
 */
export function usePlacePick(
  parameters: PlaceSearchParameters,
  navigation: PlacePickNavigation,
): (place: NativeDestination) => Promise<void> {
  const isPickingRef: RefObject<boolean> = useRef<boolean>(false);

  return async (place: NativeDestination): Promise<void> => {
    if (isPickingRef.current) {
      return;
    }

    isPickingRef.current = true;
    try {
      await pickSearchedPlace(place, parameters, navigation);
    } finally {
      isPickingRef.current = false;
    }
  };
}
