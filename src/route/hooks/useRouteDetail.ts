import { useMemo } from "react";
import { endpointsOf } from "../enums/routeText";
import { hasSafetyScore } from "../services/routeScore";
import { safetySpotSummaryOf } from "../services/safetySpotSummary";
import { buildDetailMarkers } from "../lib/detailMarkers";
import type { SelectedRouteParams } from "../../common/types/navigationTypes";
import type { MapMarker } from "../../common/types/map";
import type { LatLng, RouteOption } from "../../common/types/types";
import type { SafetySpotSummary } from "../types/safetySpotSummary";

export interface RouteDetail {
  option: RouteOption;
  origin: LatLng;
  endpoints: string;
  mapMarkers: MapMarker[];
  hasScore: boolean;
  safetySpotSummary: SafetySpotSummary;
}

export function useRouteDetail(params: SelectedRouteParams): RouteDetail {
  const { route: option, origin, originName, destination }: SelectedRouteParams = params;

  const mapMarkers: MapMarker[] = useMemo<MapMarker[]>(
    (): MapMarker[] => buildDetailMarkers(option.markers, origin, destination),
    [option.markers, origin, destination],
  );

  const safetySpotSummary: SafetySpotSummary = useMemo<SafetySpotSummary>(
    (): SafetySpotSummary => safetySpotSummaryOf(option),
    [option],
  );

  return {
    option, origin, endpoints: endpointsOf(originName, destination.name), mapMarkers,
    hasScore: hasSafetyScore(option), safetySpotSummary
  };
}
