import { useMemo } from "react";
import type { NativeDestination, RouteMarker, RouteOption } from "../../common/types/types";
import type { ShareRoute } from "../../share/types/share";
import type { RouteRemaining } from "../services/routeProgress";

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
