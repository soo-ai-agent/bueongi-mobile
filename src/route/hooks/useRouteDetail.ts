import { useMemo } from "react";
import type { LayoutChangeEvent } from "react-native";
import { useSafeAreaInsets, type EdgeInsets } from "react-native-safe-area-context";
import type { MapMarker } from "../../common/types/map";
import { useSheetInset } from "../../common/hooks/useSheetInset";
import { useMarkerCard, type MarkerCard } from "./useMarkerCard";
import { toMapMarker } from "../lib/toMapMarker";
import type { LatLng, NativeDestination, RouteMarker, RouteOption, SafetyItemName } from "../../common/types/types";
import type { SelectedRouteParams } from "../../common/types/navigationTypes";
import { MapMarkerType } from "../../common/enums/map";

interface SafetySpotSummaryState {
  markers: RouteMarker[];
  overlapPercent: number;
  sourceOrigin: string;
  sourceBasedOn: string;
  unscoredItems: SafetyItemName[];
}

interface RouteDetailScreenState {
  insets: EdgeInsets;
  sheetHeight: number;
  measureSheet: (event: LayoutChangeEvent) => void;
  markerCard: MarkerCard;
  option: RouteOption;
  origin: LatLng;
  destination: NativeDestination;
  mapMarkers: MapMarker[];
  safetySpotSummary: SafetySpotSummaryState;
  startNavigation: () => void;
}

export function useRouteDetail(
  params: SelectedRouteParams,
  goToNavigation: (selected: SelectedRouteParams) => void,
): RouteDetailScreenState {
  const insets: EdgeInsets = useSafeAreaInsets();
  const { sheetHeight, measureSheet } = useSheetInset();
  const markerCard: MarkerCard = useMarkerCard();
  const { route: option, origin, destination } = params;

  const mapMarkers: MapMarker[] = useMemo<MapMarker[]>(() => {
    const fromRoute: MapMarker[] = option.markers.map(toMapMarker);
    if (fromRoute.length > 0) {
      return fromRoute;
    }
    return [
      { lat: origin.lat, lng: origin.lng, type: MapMarkerType.START },
      { lat: destination.lat, lng: destination.lng, type: MapMarkerType.END },
    ];
  }, [option.markers, origin, destination]);

  let overlapPercent: number = 0;
  if (option.scoreDetail.safePathOverlap > 0) {
    overlapPercent = Math.round(option.scoreDetail.safePathOverlap * 100);
  }
  const safetySpotSummary: SafetySpotSummaryState = {
    markers: option.markers, overlapPercent, sourceOrigin: option.source.origin,
    sourceBasedOn: option.source.basedOn, unscoredItems: option.scoreDetail.unscoredItems
  };

  const startNavigation = () => {
    goToNavigation({ route: option, origin, destination });
  };

  return {
    insets, sheetHeight, measureSheet, markerCard, option, origin, destination, mapMarkers,
    safetySpotSummary, startNavigation
  };
}
