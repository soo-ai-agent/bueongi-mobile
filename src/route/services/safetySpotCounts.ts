import { MapMarkerType } from "../../common/enums/map";
import { SafetyItemName } from "../../common/enums/route";
import type { RouteMarker } from "../../common/types/types";
import { getNoDataNote, SafetyFacilityLabel } from "../enums/safetyFacility";
import type { SafetySpotCount } from "../types/safetySpot";

const COUNTED_SPOTS: { type: MapMarkerType; label: string }[] = [
  { type: MapMarkerType.CCTV, label: SafetyFacilityLabel.CCTV },
  { type: MapMarkerType.BELL, label: SafetyFacilityLabel.BELL },
  { type: MapMarkerType.STORE, label: SafetyFacilityLabel.STORE },
  { type: MapMarkerType.POLICE, label: SafetyFacilityLabel.POLICE },
  { type: MapMarkerType.SAFEHOUSE, label: SafetyFacilityLabel.SAFEHOUSE },
  { type: MapMarkerType.LAMP, label: SafetyFacilityLabel.LAMP },
  { type: MapMarkerType.SECURITY_LAMP, label: SafetyFacilityLabel.SECURITY_LAMP },
];

const UNSCORED_TYPES: Record<SafetyItemName, MapMarkerType[]> = {
  [SafetyItemName.CCTV]: [MapMarkerType.CCTV],
  [SafetyItemName.LAMP]: [MapMarkerType.LAMP, MapMarkerType.SECURITY_LAMP],
  [SafetyItemName.BELL]: [MapMarkerType.BELL],
  [SafetyItemName.SAFEHOUSE]: [MapMarkerType.SAFEHOUSE],
  [SafetyItemName.POLICE]: [MapMarkerType.POLICE],
  [SafetyItemName.SAFE_PATH]: [],
};

function getTypesWithoutData(unscoredItems: SafetyItemName[]): MapMarkerType[] {
  const types: MapMarkerType[] = [];
  for (const item of unscoredItems) {
    types.push(...UNSCORED_TYPES[item]);
  }
  return types;
}

function countMarkersOfType(markers: RouteMarker[], type: MapMarkerType): number {
  let count: number = 0;
  for (const marker of markers) {
    if (marker.type === type) {
      count += 1;
    }
  }
  return count;
}

export function countSafetySpots(markers: RouteMarker[], unscoredItems: SafetyItemName[]): SafetySpotCount[] {
  const noDataTypes: MapMarkerType[] = getTypesWithoutData(unscoredItems);
  const counts: SafetySpotCount[] = [];
  for (const spot of COUNTED_SPOTS) {
    const count: number = countMarkersOfType(markers, spot.type);
    const hasData: boolean = !noDataTypes.includes(spot.type);
    counts.push({ type: spot.type, label: spot.label, hasData, count });
  }
  return counts;
}

export function getSafetyNoDataNote(unscoredItems: SafetyItemName[]): string {
  const noDataTypes: MapMarkerType[] = getTypesWithoutData(unscoredItems);
  const labels: string[] = [];
  for (const spot of COUNTED_SPOTS) {
    if (noDataTypes.includes(spot.type)) {
      labels.push(spot.label);
    }
  }
  if (labels.length === 0) {
    return "";
  }
  return getNoDataNote(labels);
}
