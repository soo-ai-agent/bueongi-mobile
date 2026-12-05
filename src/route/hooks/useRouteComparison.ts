import { useMemo, useState } from "react";
import type { LayoutChangeEvent } from "react-native";
import { useSheetInset } from "../../common/hooks/useSheetInset";
import type { SheetInset } from "../../common/hooks/useSheetInset";
import { useSelectedDestination } from "../../place/hooks/useSelectedDestination";
import type { SelectedDestination } from "../../place/hooks/useSelectedDestination";
import { useUserLocation } from "../../common/hooks/useUserLocation";
import { useSafeRoutes } from "./useSafeRoutes";
import type { SafeRoutes } from "./useSafeRoutes";
import { useOriginRequest } from "./useOriginRequest";
import type { OriginRequest } from "./useOriginRequest";
import type { OriginState } from "../types/origin";
import type { CarriedOrigin, LatLng, RouteOption, UserLocation } from "../../common/types/types";
import type { RouteComparisonParams, SelectedRouteParams } from "../../common/types/navigationTypes";
import type { DestinationSelection } from "../../place/types/place";
import type { MapMarker } from "../../common/types/map";
import { RouteType } from "../../common/enums/route";
import { hasValidCoordinates } from "../../common/utils/geo";
import { OriginStatus } from "../enums/origin";
import { buildComparisonMarkers, pickComparisonMapCenter } from "../lib/comparisonMarkers";
import { originLabelOf, originNameOf, toCarriedOrigin } from "../lib/origin";

export interface RouteComparison {
  destination: DestinationSelection;
  originState: OriginState;
  originLabel: string;
  originToCarry: CarriedOrigin;
  requestOrigin: () => Promise<void>;
  routeOptions: RouteOption[];
  isRoutesLoading: boolean;
  routesError: string;
  reload: () => void;
  previewType: RouteType;
  selectPreviewType: (routeType: RouteType) => void;
  previewRoute: RouteOption | undefined;
  mapCenter: LatLng;
  userLocation: UserLocation;
  sheetHeight: number;
  measureSheet: (event: LayoutChangeEvent) => void;
  mapMarkers: MapMarker[];
  selectRoute: (option: RouteOption) => Promise<void>;
  searchDestination: () => Promise<void>;
}

export function useRouteComparison(
  params: RouteComparisonParams,
  onRouteSelected: (selected: SelectedRouteParams) => void,
  goToPlaceSearch: () => void,
): RouteComparison {
  const {
    destination, commitRecent, clearSelected
  }: SelectedDestination = useSelectedDestination(params.destination);
  const { originState, requestOrigin }: OriginRequest = useOriginRequest(params.origin);
  const [previewType, setPreviewType] = useState<RouteType>(RouteType.SAFE);
  const { sheetHeight, measureSheet }: SheetInset = useSheetInset();

  const userLocation: UserLocation = useUserLocation();

  const canRequestRoute: boolean = destination.isSelected && hasValidCoordinates(destination.destination);
  const { routeOptions, isRoutesLoading, routesError, reload }: SafeRoutes = useSafeRoutes(
    originState,
    destination,
    canRequestRoute,
  );

  const selectRoute = async (option: RouteOption): Promise<void> => {
    if (originState.status !== OriginStatus.READY || !destination.isSelected) {
      return;
    }
    await commitRecent(destination.destination);
    onRouteSelected({
      route: option, origin: originState.origin.position, originName: originNameOf(originState.origin),
      destination: destination.destination
    });
  };

  const searchDestination = async (): Promise<void> => {
    await clearSelected();
    goToPlaceSearch();
  };

  const previewRoute: RouteOption | undefined = useMemo<RouteOption | undefined>((): RouteOption | undefined => {
    if (routeOptions.length === 0) {
      return undefined;
    }
    return routeOptions.find((option) => option.type === previewType) ?? routeOptions[0];
  }, [routeOptions, previewType]);

  const mapCenter: LatLng = pickComparisonMapCenter(originState, userLocation, destination);

  const mapMarkers: MapMarker[] = useMemo<MapMarker[]>(
    (): MapMarker[] => buildComparisonMarkers(previewRoute, destination, originState, userLocation),
    [previewRoute, destination, originState, userLocation],
  );

  return {
    destination, originState, originLabel: originLabelOf(originState), originToCarry: toCarriedOrigin(originState),
    requestOrigin, routeOptions, isRoutesLoading,
    routesError, reload, previewType, selectPreviewType: setPreviewType, previewRoute, mapCenter, userLocation,
    sheetHeight, measureSheet, mapMarkers, selectRoute, searchDestination
  };
}
