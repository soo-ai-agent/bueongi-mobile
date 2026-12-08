import { useMemo, useState } from "react";
import { RouteType } from "../../common/enums/route";
import type { MapMarker } from "../../common/types/map";
import type { LatLng, RouteOption, UserLocation, DestinationSelection } from "../../common/types/types";
import { makeComparisonMarkers, pickComparisonMapCenter } from "../lib/comparisonMarkers";
import { pickPreviewRoute } from "../services/routeComparison";
import type { OriginState } from "../types/origin";
import type { PreviewRoute } from "../types/routeComparison";

export interface RoutePreview {
  previewRoute: PreviewRoute;
  selectPreviewType: (routeType: RouteType) => void;
  previewPath: LatLng[];
  mapCenter: LatLng;
  mapMarkers: MapMarker[];
}

const NO_PATH: LatLng[] = [];

function getPreviewPath(previewRoute: PreviewRoute): LatLng[] {
  if (previewRoute.hasRoute) {
    return previewRoute.route.path;
  }
  return NO_PATH;
}

/**
 * 미리 볼 경로 종류를 갖고, 지도에 그릴 경로와 마커를 계산합니다.
 *
 * @param routeOptions 찾은 경로 목록
 * @param destination 목적지
 * @param originState 출발지 상태
 * @param userLocation 현재 위치 상태
 * @returns 미리 보는 경로, 지도 중심과 마커, 종류 선택 함수
 */
export function useRoutePreview(
  routeOptions: RouteOption[],
  destination: DestinationSelection,
  originState: OriginState,
  userLocation: UserLocation,
): RoutePreview {
  const [previewType, setPreviewType] = useState<RouteType>(RouteType.SAFE);

  const previewRoute: PreviewRoute = useMemo<PreviewRoute>(
    (): PreviewRoute => pickPreviewRoute(routeOptions, previewType),
    [routeOptions, previewType],
  );

  const mapMarkers: MapMarker[] = useMemo<MapMarker[]>(
    (): MapMarker[] => makeComparisonMarkers(previewRoute, destination, originState, userLocation),
    [previewRoute, destination, originState, userLocation],
  );

  const previewPath: LatLng[] = getPreviewPath(previewRoute);
  const mapCenter: LatLng = pickComparisonMapCenter(originState, userLocation, destination);

  return { previewRoute, selectPreviewType: setPreviewType, previewPath, mapCenter, mapMarkers };
}
