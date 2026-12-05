import type { RouteMarker, SafetyItemName } from "../../common/types/types";

export interface SafetySpotSummary {
  markers: RouteMarker[];
  overlapPercent: number;
  sourceOrigin: string;
  sourceBasedOn: string;
  unscoredItems: SafetyItemName[];
}
