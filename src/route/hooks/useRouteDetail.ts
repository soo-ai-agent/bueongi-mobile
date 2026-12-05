import { useMemo } from "react";
import type { LayoutChangeEvent } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { EdgeInsets } from "react-native-safe-area-context";
import { useSheetInset } from "../../common/hooks/useSheetInset";
import type { SheetInset } from "../../common/hooks/useSheetInset";
import { useMarkerCard } from "./useMarkerCard";
import type { MarkerCard } from "./useMarkerCard";
import { buildDetailMarkers } from "../lib/detailMarkers";
import type { SelectedRouteParams } from "../../common/types/navigationTypes";
import type { MapMarker } from "../../common/types/map";
import type { LatLng, NativeDestination, RouteMarker, RouteOption, SafetyItemName } from "../../common/types/types";

export interface SafetySpotSummary {
  markers: RouteMarker[];
  overlapPercent: number;
  sourceOrigin: string;
  sourceBasedOn: string;
  unscoredItems: SafetyItemName[];
}

export interface RouteDetail {
  insets: EdgeInsets;
  sheetHeight: number;
  measureSheet: (event: LayoutChangeEvent) => void;
  markerCard: MarkerCard;
  option: RouteOption;
  origin: LatLng;
  destination: NativeDestination;
  mapMarkers: MapMarker[];
  safetySpotSummary: SafetySpotSummary;
  startNavigation: () => void;
}

export function useRouteDetail(
  params: SelectedRouteParams,
  goToNavigation: (selected: SelectedRouteParams) => void,
): RouteDetail {
  const insets: EdgeInsets = useSafeAreaInsets();
  const { sheetHeight, measureSheet }: SheetInset = useSheetInset();
  const markerCard: MarkerCard = useMarkerCard();
  const { route: option, origin, destination }: SelectedRouteParams = params;

  const mapMarkers: MapMarker[] = useMemo<MapMarker[]>(
    (): MapMarker[] => buildDetailMarkers(option.markers, origin, destination),
    [option.markers, origin, destination],
  );

  let overlapPercent: number = 0;
  if (option.scoreDetail.safePathOverlap > 0) {
    overlapPercent = Math.round(option.scoreDetail.safePathOverlap * 100);
  }
  const safetySpotSummary: SafetySpotSummary = {
    markers: option.markers, overlapPercent, sourceOrigin: option.source.origin,
    sourceBasedOn: option.source.basedOn, unscoredItems: option.scoreDetail.unscoredItems
  };

  const startNavigation = (): void => {
    goToNavigation({ route: option, origin, destination });
  };

  return {
    insets, sheetHeight, measureSheet, markerCard, option, origin, destination, mapMarkers,
    safetySpotSummary, startNavigation
  };
}
