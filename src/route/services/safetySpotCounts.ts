import { MapMarkerType } from "../../common/enums/map";
import { SafetyFacilityLabel } from "../enums/safetyFacility";
import type { RouteMarker } from "../../common/types/types";

export interface SafetySpotCount {
  type: MapMarkerType;
  label: string;
  count: number;
}

const COUNTED: { type: MapMarkerType; label: string }[] = [
  { type: MapMarkerType.CCTV, label: SafetyFacilityLabel.CCTV },
  { type: MapMarkerType.BELL, label: SafetyFacilityLabel.BELL },
  { type: MapMarkerType.SAFEHOUSE, label: SafetyFacilityLabel.SAFEHOUSE },
  { type: MapMarkerType.POLICE, label: SafetyFacilityLabel.POLICE },
  { type: MapMarkerType.LAMP, label: SafetyFacilityLabel.LAMP },
  { type: MapMarkerType.SECURITY_LAMP, label: SafetyFacilityLabel.SECURITY_LAMP },
];

export function countSafetySpots(markers: RouteMarker[]): SafetySpotCount[] {
  const counts: SafetySpotCount[] = [];
  for (const spot of COUNTED) {
    let count: number = 0;
    for (const marker of markers) {
      if (marker.type === spot.type) {
        count += 1;
      }
    }
    counts.push({ type: spot.type, label: spot.label, count });
  }
  return counts;
}

export function totalSafetySpots(counts: SafetySpotCount[]): number {
  let total: number = 0;
  for (const spot of counts) {
    total += spot.count;
  }
  return total;
}
