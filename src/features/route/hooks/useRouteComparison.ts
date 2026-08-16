import { useEffect, useMemo, useState } from "react";
import {
  commitRecentDestination,
  loadSelectedDestination,
} from "../../../shared/lib/appData";
import type { MapMarker } from "../../../shared/components/KakaoMapView";
import { getCurrentOrigin, getOriginErrorMessage } from "../../../shared/lib/location";
import { useSafeRoutes } from "./useSafeRoutes";
import { type LatLng, type NativeDestination, type RouteMapPoi, type RouteOption } from "../../../shared/types/types";
import { MapMarkerType } from "../../../shared/enums/map";
import { RouteType } from "../enums/route";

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
    lat: poi.lat,
    lng: poi.lng,
    type: poi.type,
    name: poi.name,
    purpose: poi.purpose,
    cameraCount: poi.cameraCount,
    address: poi.address,
    phone: poi.phone,
  };
}

export interface RouteComparisonParams {
  // 목적지를 고르기 전, 위치 권한을 받기 전에도 화면은 열린다.
  destination?: NativeDestination;
  manualOrigin?: LatLng;
}

export interface RouteComparisonScreenState {
  /** 목적지 미확정이 실제 상태 — 화면은 검색 유도 가드를 띄운다. */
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
  /** 목적지·출발지가 모두 없으면 지도 중심을 정할 수 없다 — 화면은 가드를 띄운다. */
  mapCenter: LatLng | undefined;
  mapMarkers: MapMarker[];
  selectRoute: (option: RouteOption) => Promise<void>;
}

export function useRouteComparison(
  params: RouteComparisonParams,
  onRouteSelected: (option: RouteOption, origin: LatLng, destination: NativeDestination) => void,
): RouteComparisonScreenState {
  const [destination, setDestination] = useState<NativeDestination | undefined>(
    params.destination,
  );
  const [origin, setOrigin] = useState<LatLng | undefined>(
    params.manualOrigin,
  );
  const [originLoading, setOriginLoading] = useState(false);
  const [originError, setOriginError] = useState("");
  const [previewType, setPreviewType] = useState<RouteType>(RouteType.SAFE);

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

  const canRequestRoute =
    destination !== undefined && hasValidCoordinates(destination);
  const { routeOptions, routesLoading, routesError, reload } = useSafeRoutes(
    origin,
    destination,
    canRequestRoute,
  );

  const requestOrigin = async () => {
    setOriginLoading(true);
    setOriginError("");
    try {
      setOrigin(await getCurrentOrigin());
    } catch (error) {
      setOriginError(
        getOriginErrorMessage(
          error instanceof Error ? error : new Error("현재 위치 확인 실패"),
        ),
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

  const mapCenter = origin ?? destination;

  const mapMarkers: MapMarker[] = useMemo<MapMarker[]>(() => {
    if (!destination) {
      return [];
    }
    const fromRoute = (previewRoute?.markers ?? []).map(poiToMapMarker);
    if (fromRoute.length > 0) {
      return fromRoute;
    }
    const fallback: MapMarker[] = [
      { lat: destination.lat, lng: destination.lng, type: MapMarkerType.END },
    ];
    if (origin) {
      fallback.unshift({
        lat: origin.lat,
        lng: origin.lng,
        type: MapMarkerType.START,
      });
    }
    return fallback;
  }, [previewRoute, destination, origin]);

  return {
    destination,
    origin,
    originLoading,
    originError,
    requestOrigin,
    routeOptions,
    routesLoading,
    routesError,
    reload,
    previewType,
    selectPreviewType,
    previewRoute,
    mapCenter,
    mapMarkers,
    selectRoute,
  };
}
