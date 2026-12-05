import { useMemo } from "react";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useSheetInset } from "../../common/hooks/useSheetInset";
import { useMarkerCard } from "./useMarkerCard";
import { buildDetailMarkers } from "../lib/detailMarkers";
import type { SelectedRouteParams } from "../../common/types/navigationTypes";

export function useRouteDetail(params: SelectedRouteParams, goToNavigation: (selected: SelectedRouteParams) => void) {
  const insets = useSafeAreaInsets();
  const { sheetHeight, measureSheet } = useSheetInset();
  const markerCard = useMarkerCard();
  const { route: option, origin, destination } = params;

  const mapMarkers = useMemo(
    () => buildDetailMarkers(option.markers, origin, destination),
    [option.markers, origin, destination],
  );

  let overlapPercent = 0;
  if (option.scoreDetail.safePathOverlap > 0) {
    overlapPercent = Math.round(option.scoreDetail.safePathOverlap * 100);
  }
  const safetySpotSummary = {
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
