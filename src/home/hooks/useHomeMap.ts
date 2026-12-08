import { useMemo } from "react";
import type { UserLocation } from "../../common/types/types";
import { getHomeMap, type HomeMap } from "../services/homeMap";

/**
 * 현재 위치로 홈 지도의 중심과 마커를 계산합니다.
 *
 * @param userLocation 현재 위치 상태
 * @returns 홈 지도에 그릴 값
 */
export function useHomeMap(userLocation: UserLocation): HomeMap {
  return useMemo<HomeMap>(() => getHomeMap(userLocation), [userLocation]);
}
