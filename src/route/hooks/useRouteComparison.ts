import { useEffect, useMemo, useRef, useState } from "react";
import { useSheetInset } from "../../common/hooks/useSheetInset";
import { useSelectedDestination } from "../../place/hooks/useSelectedDestination";
import { useUserLocation } from "../../common/hooks/useUserLocation";
import { useSafeRoutes } from "./useSafeRoutes";
import { useOriginRequest } from "./useOriginRequest";
import type { LatLng, NativeDestination, RouteOption } from "../../common/types/types";
import { RouteType } from "../../common/enums/route";
import { hasValidCoordinates } from "../../common/utils/geo";
import { buildComparisonMarkers } from "../lib/comparisonMarkers";

interface RouteComparisonParams {
  destination?: NativeDestination;
  manualOrigin?: LatLng;
}

export function useRouteComparison(
  params: RouteComparisonParams,
  onRouteSelected: (option: RouteOption, origin: LatLng, destination: NativeDestination) => void,
  goToPlaceSearch: () => void,
) {
  const { destination, commitRecent, clearSelected } = useSelectedDestination(params.destination);
  const {
    origin, isOriginLoading, originError, requestOrigin, applyManualOrigin
  } = useOriginRequest(params.manualOrigin);
  const [previewType, setPreviewType] = useState(RouteType.SAFE);
  const { sheetHeight, measureSheet } = useSheetInset();

  const paramManualOrigin = params.manualOrigin;
  useEffect(() => {
    if (paramManualOrigin) {
      applyManualOrigin(paramManualOrigin);
    }
  }, [paramManualOrigin]);

  const { position: currentPosition } = useUserLocation();

  const hasRequestedOriginRef = useRef(false);
  useEffect(() => {
    if (origin || hasRequestedOriginRef.current) {
      return;
    }
    hasRequestedOriginRef.current = true;
    void requestOrigin();
  }, [origin]);

  const canRequestRoute = destination !== undefined && hasValidCoordinates(destination);
  const { routeOptions, isRoutesLoading, routesError, reload } = useSafeRoutes(
    origin,
    destination,
    canRequestRoute,
  );

  const selectRoute = async (option: RouteOption) => {
    if (!origin || !destination) {
      return;
    }
    await commitRecent(destination);
    onRouteSelected(option, origin, destination);
  };

  const searchDestination = async () => {
    await clearSelected();
    goToPlaceSearch();
  };

  const previewRoute = useMemo(() => {
    if (routeOptions.length === 0) {
      return undefined;
    }
    return routeOptions.find((option) => option.type === previewType) ?? routeOptions[0];
  }, [routeOptions, previewType]);

  let mapCenter = origin;
  if (!mapCenter) {
    mapCenter = currentPosition;
  }
  if (!mapCenter && destination) {
    mapCenter = { lat: destination.lat, lng: destination.lng };
  }

  const mapMarkers = useMemo(
    () => buildComparisonMarkers(previewRoute, destination, origin, currentPosition),
    [previewRoute, destination, origin, currentPosition],
  );

  return {
    destination, origin, isOriginLoading, originError, requestOrigin, routeOptions, isRoutesLoading,
    routesError, reload, previewType, selectPreviewType: setPreviewType, previewRoute, mapCenter, currentPosition,
    sheetHeight, measureSheet, mapMarkers, selectRoute, searchDestination
  };
}
