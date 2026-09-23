import { useEffect, useMemo, useRef, useState } from "react";
import type { LayoutChangeEvent } from "react-native";
import { useSheetInset } from "../../common/hooks/useSheetInset";
import { commitRecentDestination, loadSelectedDestination } from "../../common/lib/appData";
import type { MapMarker } from "../../common/types/map";
import { getOriginErrorMessage } from "../../common/lib/location";
import { getCurrentUserLocation } from "../../common/lib/locationStore";
import { useUserLocation } from "../../common/hooks/useUserLocation";
import { useSafeRoutes } from "./useSafeRoutes";
import { type LatLng, type NativeDestination, type RouteMapPoi, type RouteOption } from "../../common/types/types";
import { MapMarkerType } from "../../common/enums/map";
import { RouteType } from "../../common/enums/route";

const MAX_MAP_COORDINATE: number = 180;

function hasValidCoordinates(dest: NativeDestination): boolean {
  return (
    Number.isFinite(dest.lat) &&
    Number.isFinite(dest.lng) &&
    Math.abs(dest.lat) <= 90 &&
    Math.abs(dest.lng) <= MAX_MAP_COORDINATE
  );
}

function poiToMapMarker(poi: RouteMapPoi): MapMarker {
  return {
    lat: poi.lat, lng: poi.lng, type: poi.type, name: poi.name, purpose: poi.purpose,
    cameraCount: poi.cameraCount, address: poi.address, phone: poi.phone
  };
}

interface RouteComparisonParams {
  destination?: NativeDestination; // 목적지를 고르기 전에 화면이 열리면 없음
  manualOrigin?: LatLng; // 출발지를 손으로 고르지 않았으면 없음
}

interface RouteComparisonScreenState {
  destination: NativeDestination | undefined;
  /** 현재 위치 확인 전이면 없다. */
  origin: LatLng | undefined;
  originLoading: boolean;
  /** 위치 획득 실패 시에만 채워진다. */
  originError: string;
  requestOrigin: () => Promise<void>;
  routeOptions: RouteOption[];
  routesLoading: boolean;
  routesError: string;
  reload: () => void;
  previewType: RouteType;
  selectPreviewType: (routeType: RouteType) => void;
  previewRoute: RouteOption | undefined;
  /** 목적지·출발지가 모두 없으면 없다. */
  mapCenter: LatLng | undefined;
  /** 첫 측위 전이면 없다. */
  currentPosition: LatLng | undefined;
  sheetHeight: number;
  measureSheet: (event: LayoutChangeEvent) => void;
  mapMarkers: MapMarker[];
  selectRoute: (option: RouteOption) => Promise<void>;
}

export function useRouteComparison(
  params: RouteComparisonParams,
  onRouteSelected: (option: RouteOption, origin: LatLng, destination: NativeDestination) => void,
): RouteComparisonScreenState {
  const [destination, setDestination] = useState<NativeDestination | undefined>(params.destination);
  const [origin, setOrigin] = useState<LatLng | undefined>(params.manualOrigin);
  const [originLoading, setOriginLoading] = useState(false);
  const [originError, setOriginError] = useState("");
  const [previewType, setPreviewType] = useState<RouteType>(RouteType.SAFE);
  const { sheetHeight, measureSheet } = useSheetInset();

  const selectPreviewType = (routeType: RouteType): void => {
    setPreviewType(routeType);
  };

  const paramDestination = params.destination;
  const paramManualOrigin = params.manualOrigin;
  useEffect(() => {
    if (paramDestination) {
      setDestination(paramDestination);
      return;
    }
    let active: boolean = true;
    loadSelectedDestination().then((loaded) => {
      if (active && loaded) {
        setDestination(loaded);
      }
    });
    return () => {
      active = false;
    };
  }, [paramDestination]);
  useEffect(() => {
    if (paramManualOrigin) {
      setOrigin(paramManualOrigin);
      setOriginError("");
    }
  }, [paramManualOrigin]);

  const { position: currentPosition } = useUserLocation();

  const originRequestedRef = useRef(false);
  useEffect(() => {
    if (origin || originRequestedRef.current) {
      return;
    }
    originRequestedRef.current = true;
    void requestOrigin();
  }, [origin]);

  const canRequestRoute = destination !== undefined && hasValidCoordinates(destination);
  const { routeOptions, routesLoading, routesError, reload } = useSafeRoutes(
    origin,
    destination,
    canRequestRoute,
  );

  const requestOrigin = async () => {
    setOriginLoading(true);
    setOriginError("");
    try {
      setOrigin(await getCurrentUserLocation());
    } catch (error) {
      setOriginError(
        getOriginErrorMessage(error instanceof Error ? error : new Error("현재 위치 확인 실패")),
      );
    } finally {
      setOriginLoading(false);
    }
  };

  const selectRoute = async (option: RouteOption): Promise<void> => {
    if (!origin || !destination) {
      return;
    }
    await commitRecentDestination(destination);
    onRouteSelected(option, origin, destination);
  };

  const previewRoute: RouteOption | undefined = useMemo(() => {
    if (routeOptions.length === 0) {
      return undefined;
    }
    return routeOptions.find((r) => r.type === previewType) ?? routeOptions[0];
  }, [routeOptions, previewType]);

  let mapCenter: LatLng | undefined = origin;
  if (!mapCenter) {
    mapCenter = currentPosition;
  }
  if (!mapCenter && destination) {
    mapCenter = { lat: destination.lat, lng: destination.lng };
  }

  const mapMarkers: MapMarker[] = useMemo<MapMarker[]>(() => {
    if (!destination) {
      return [];
    }
    const fromRoute = (previewRoute?.markers ?? []).map(poiToMapMarker);
    const markers: MapMarker[] = fromRoute.length > 0
      ? fromRoute
      : [{ lat: destination.lat, lng: destination.lng, type: MapMarkerType.END }];
    if (fromRoute.length === 0 && origin) {
      markers.unshift({ lat: origin.lat, lng: origin.lng, type: MapMarkerType.START });
    }
    if (currentPosition) {
      markers.push({
        lat: currentPosition.lat, lng: currentPosition.lng, type: MapMarkerType.CURRENT_LOCATION
      });
    }
    return markers;
  }, [previewRoute, destination, origin, currentPosition]);

  return {
    destination, origin, originLoading, originError, requestOrigin, routeOptions, routesLoading,
    routesError, reload, previewType, selectPreviewType, previewRoute, mapCenter, currentPosition,
    sheetHeight, measureSheet, mapMarkers, selectRoute
  };
}
