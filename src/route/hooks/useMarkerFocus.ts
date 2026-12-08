import { useCallback, useState } from "react";
import type { MapMarkerType } from "../../common/enums/map";
import { NO_MARKER_FOCUS } from "../../map/enums/map";
import type { MapFocusTarget } from "../../map/types/map";

export interface MarkerFocus {
  focusedMarkerType: MapFocusTarget;
  focusOn: (type: MapMarkerType) => void;
}

/**
 * 지도에서 초점을 둘 마커 종류를 갖고 있습니다.
 *
 * @returns 초점 대상과 초점을 옮기는 함수
 */
export function useMarkerFocus(): MarkerFocus {
  const [focusedMarkerType, setFocusedMarkerType] = useState<MapFocusTarget>(NO_MARKER_FOCUS);

  const focusOn: (type: MapMarkerType) => void = useCallback((type: MapMarkerType): void => {
    setFocusedMarkerType((previous: MapFocusTarget): MapFocusTarget => ({ type, requestId: previous.requestId + 1 }));
  }, []);

  return { focusedMarkerType, focusOn };
}
