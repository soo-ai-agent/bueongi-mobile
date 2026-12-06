import { useMemo, useState } from "react";
import { RouteType } from "../../common/enums/route";
import type { MapMarker } from "../../common/types/map";
import type { LatLng, RouteOption, UserLocation } from "../../common/types/types";
import type { DestinationSelection } from "../../place/types/place";
import { buildComparisonMarkers, pickComparisonMapCenter } from "../lib/comparisonMarkers";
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
    (): MapMarker[] => buildComparisonMarkers(previewRoute, destination, originState, userLocation),
    [previewRoute, destination, originState, userLocation],
  );

  return {
    previewRoute, selectPreviewType: setPreviewType,
    previewPath: previewRoute.hasRoute ? previewRoute.route.path : NO_PATH,
    mapCenter: pickComparisonMapCenter(originState, userLocation, destination), mapMarkers
  };
}
