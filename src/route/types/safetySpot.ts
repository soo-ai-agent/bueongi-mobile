import type { MapMarkerType } from "../../common/enums/map";

export interface SafetySpotCount {
  type: MapMarkerType;
  label: string;
  count: number;
}
