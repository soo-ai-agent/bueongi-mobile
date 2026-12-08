import { useMemo } from "react";
import type { NativeDestination, RouteMarker, RouteOption } from "../../common/types/types";
import type { ShareRoute } from "../../share/types/share";
import type { RouteRemaining } from "../services/routeProgress";

/**
 * 보호자 지도에 보낼 경로 정보를 만듭니다.
 *
 * @param destination 목적지
 * @param routeOption 안내 중인 경로
 * @param safetySpotMarkers 안전 지점 마커
 * @param routeTotal 경로 전체 거리와 시간
 * @returns 보호자에게 보낼 경로
 */
export function useShareRoute(
  destination: NativeDestination,
  routeOption: RouteOption,
  safetySpotMarkers: RouteMarker[],
  routeTotal: RouteRemaining,
): ShareRoute {
  return useMemo<ShareRoute>(
    (): ShareRoute => ({
      destination,
      path: routeOption.path,
      safetySpotMarkers,
      type: routeOption.type,
      totalDistanceMeters: routeTotal.distanceMeters,
      totalTimeSeconds: routeTotal.timeSeconds,
    }),
    [destination, routeOption.path, safetySpotMarkers, routeOption.type, routeTotal],
  );
}
