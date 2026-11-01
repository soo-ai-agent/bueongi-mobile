import { useEffect, useMemo, useRef, useState } from "react";
import type { LayoutChangeEvent } from "react-native";
import { useSheetInset } from "../../common/hooks/useSheetInset";
import { useSelectedDestination, type SelectedDestination } from "../../place/hooks/useSelectedDestination";
import type { MapMarker } from "../../common/types/map";
import { useUserLocation } from "../../common/hooks/useUserLocation";
import { useSafeRoutes } from "./useSafeRoutes";
import { useOriginRequest, type OriginRequest } from "./useOriginRequest";
import { type LatLng, type NativeDestination, type RouteOption } from "../../common/types/types";
import { RouteType } from "../../common/enums/route";
import { hasValidCoordinates } from "../../common/utils/geo";
import { buildComparisonMarkers } from "../lib/comparisonMarkers";

interface RouteComparisonParams {
  destination?: NativeDestination;
  manualOrigin?: LatLng;
}

interface RouteComparisonScreenState {
  destination: NativeDestination | undefined;
  origin: LatLng | undefined;
  isOriginLoading: boolean;
  originError: string;
  requestOrigin: () => Promise<void>;
  routeOptions: RouteOption[];
  isRoutesLoading: boolean;
  routesError: string;
  reload: () => void;
  previewType: RouteType;
  selectPreviewType: (routeType: RouteType) => void;
  previewRoute: RouteOption | undefined;
  mapCenter: LatLng | undefined;
  currentPosition: LatLng | undefined;
  sheetHeight: number;
  measureSheet: (event: LayoutChangeEvent) => void;
  mapMarkers: MapMarker[];
  selectRoute: (option: RouteOption) => Promise<void>;
  searchDestination: () => Promise<void>;
}

export function useRouteComparison(
  params: RouteComparisonParams,
  onRouteSelected: (option: RouteOption, origin: LatLng, destination: NativeDestination) => void,
  goToPlaceSearch: () => void,
): RouteComparisonScreenState {
  const { destination, commitRecent, clearSelected }: SelectedDestination =
    useSelectedDestination(params.destination);
  const {
    origin, isOriginLoading, originError, requestOrigin, applyManualOrigin
  }: OriginRequest = useOriginRequest(params.manualOrigin);
  const [previewType, setPreviewType] = useState<RouteType>(RouteType.SAFE);
  const { sheetHeight, measureSheet } = useSheetInset();

  const selectPreviewType = (routeType: RouteType): void => {
    setPreviewType(routeType);
  };

  const paramManualOrigin: LatLng | undefined = params.manualOrigin;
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

  const canRequestRoute: boolean = destination !== undefined && hasValidCoordinates(destination);
  const { routeOptions, isRoutesLoading, routesError, reload } = useSafeRoutes(
    origin,
    destination,
    canRequestRoute,
  );

  const selectRoute = async (option: RouteOption): Promise<void> => {
    if (!origin || !destination) {
      return;
    }
    await commitRecent(destination);
    onRouteSelected(option, origin, destination);
  };

  const searchDestination = async (): Promise<void> => {
    await clearSelected();
    goToPlaceSearch();
  };

  const previewRoute: RouteOption | undefined = useMemo(() => {
    if (routeOptions.length === 0) {
      return undefined;
    }
    return routeOptions.find((option) => option.type === previewType) ?? routeOptions[0];
  }, [routeOptions, previewType]);

  let mapCenter: LatLng | undefined = origin;
  if (!mapCenter) {
    mapCenter = currentPosition;
  }
  if (!mapCenter && destination) {
    mapCenter = { lat: destination.lat, lng: destination.lng };
  }

  const mapMarkers: MapMarker[] = useMemo<MapMarker[]>(
    () => buildComparisonMarkers(previewRoute, destination, origin, currentPosition),
    [previewRoute, destination, origin, currentPosition],
  );

  return {
    destination, origin, isOriginLoading, originError, requestOrigin, routeOptions, isRoutesLoading,
    routesError, reload, previewType, selectPreviewType, previewRoute, mapCenter, currentPosition,
    sheetHeight, measureSheet, mapMarkers, selectRoute, searchDestination
  };
}
