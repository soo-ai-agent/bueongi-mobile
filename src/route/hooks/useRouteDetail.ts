import { useMemo } from "react";
import type { LayoutChangeEvent } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { EdgeInsets } from "react-native-safe-area-context";
import { useSheetInset } from "../../common/hooks/useSheetInset";
import type { SheetInset } from "../../common/hooks/useSheetInset";
import { useMarkerCard } from "./useMarkerCard";
import type { MarkerCard } from "./useMarkerCard";
import { hasSafetyScore } from "../services/routeComparison";
import { safetySpotSummaryOf } from "../services/safetySpotSummary";
import { buildDetailMarkers } from "../lib/detailMarkers";
import type { SelectedRouteParams } from "../../common/types/navigationTypes";
import type { MapMarker } from "../../common/types/map";
import type { LatLng, NativeDestination, RouteOption } from "../../common/types/types";
import type { SafetySpotSummary } from "../types/safetySpotSummary";

export interface RouteDetail {
  insets: EdgeInsets;
  sheetHeight: number;
  measureSheet: (event: LayoutChangeEvent) => void;
  markerCard: MarkerCard;
  option: RouteOption;
  origin: LatLng;
  originName: string;
  destination: NativeDestination;
  mapMarkers: MapMarker[];
  hasScore: boolean;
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
  const { route: option, origin, originName, destination }: SelectedRouteParams = params;

  const mapMarkers: MapMarker[] = useMemo<MapMarker[]>(
    (): MapMarker[] => buildDetailMarkers(option.markers, origin, destination),
    [option.markers, origin, destination],
  );

  const safetySpotSummary: SafetySpotSummary = useMemo<SafetySpotSummary>(
    (): SafetySpotSummary => safetySpotSummaryOf(option),
    [option],
  );

  const startNavigation = (): void => {
    goToNavigation({ route: option, origin, originName, destination });
  };

  return {
    insets, sheetHeight, measureSheet, markerCard, option, origin, originName, destination, mapMarkers,
    hasScore: hasSafetyScore(option), safetySpotSummary, startNavigation
  };
}
