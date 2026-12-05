import type { RouteMarker } from "../../common/types/types";
import type { SafetyItemName } from "../../common/enums/route";

export interface SafetySpotSummary {
  markers: RouteMarker[];
  overlapPercent: number;
  sourceOrigin: string;
  sourceBasedOn: string;
  unscoredItems: SafetyItemName[];
}
