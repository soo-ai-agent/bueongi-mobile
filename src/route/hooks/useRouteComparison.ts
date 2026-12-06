import { useMemo, useState } from "react";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { EdgeInsets } from "react-native-safe-area-context";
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
import { useMarkerCard } from "./useMarkerCard";
import type { MarkerCard } from "./useMarkerCard";
import type { RouteCard, RouteSheet } from "../types/routeComparison";
import type { LatLng, RouteOption, UserLocation } from "../../common/types/types";
import type { PlaceSearchParams, RouteComparisonParams, SelectedRouteParams } from "../../common/types/navigationTypes";
import type { DestinationSelection } from "../../place/types/place";
import type { MapMarker } from "../../common/types/map";
import { PlaceSearchMode } from "../../common/enums/navigation";
import { OriginSource, RouteType } from "../../common/enums/route";
import { hasValidCoordinates } from "../lib/pathGeometry";
import { OriginStatus } from "../enums/origin";
import { buildComparisonMarkers, pickComparisonMapCenter } from "../lib/comparisonMarkers";
import { originLabelOf, originNameOf, toCarriedOrigin } from "../lib/origin";
import { endpointsOf } from "../enums/routeComparison";
import { routeCardOf, routeSheetOf } from "../services/routeComparison";

export interface RouteComparison {
  insets: EdgeInsets;
  markerCard: MarkerCard;
  destination: DestinationSelection;
  endpoints: string;
  sheet: RouteSheet;
  requestOrigin: () => Promise<void>;
  routeCards: RouteCard[];
  reload: () => void;
  selectPreviewType: (routeType: RouteType) => void;
  previewPath: LatLng[];
  mapCenter: LatLng;
  sheetHeight: number;
  measureSheet: (event: LayoutChangeEvent) => void;
  mapMarkers: MapMarker[];
  selectRoute: (option: RouteOption) => Promise<void>;
  searchDestination: () => Promise<void>;
  changeDestination: () => void;
  pickOrigin: () => void;
}

const NO_PATH: LatLng[] = [];

export function useRouteComparison(
  params: RouteComparisonParams,
  onRouteSelected: (selected: SelectedRouteParams) => void,
  goToPlaceSearch: (params: PlaceSearchParams) => void,
): RouteComparison {
  const insets: EdgeInsets = useSafeAreaInsets();
  const markerCard: MarkerCard = useMarkerCard();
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
    goToPlaceSearch({ mode: PlaceSearchMode.DESTINATION, origin: { source: OriginSource.NONE }, keyword: "" });
  };

  const destinationName: string = destination.isSelected ? destination.destination.name : "";

  const changeDestination = (): void => {
    goToPlaceSearch({
      mode: PlaceSearchMode.DESTINATION, origin: toCarriedOrigin(originState), keyword: destinationName
    });
  };

  const pickOrigin = (): void => goToPlaceSearch({ mode: PlaceSearchMode.ORIGIN });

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

  const routeCards: RouteCard[] = routeOptions.map(
    (option: RouteOption): RouteCard => routeCardOf(option, previewType),
  );

  return {
    insets, markerCard, destination, endpoints: endpointsOf(originLabelOf(originState), destinationName),
    sheet: routeSheetOf(originState, isRoutesLoading, routeOptions.length > 0, routesError),
    requestOrigin, routeCards, reload, selectPreviewType: setPreviewType,
    previewPath: previewRoute ? previewRoute.path : NO_PATH, mapCenter,
    sheetHeight, measureSheet, mapMarkers, selectRoute, searchDestination, changeDestination, pickOrigin
  };
}
