import { MapMarkerType } from "../../common/enums/map";
import { SafetyItemName } from "../../common/enums/route";
import type { RouteMarker } from "../../common/types/types";
import { getNoDataNote, SafetySpotLabel } from "../enums/safetySpot";
import type { SafetySpotCount } from "../types/safetySpot";

const COUNTED_SPOTS: { type: MapMarkerType; label: string }[] = [
  { type: MapMarkerType.CCTV, label: SafetySpotLabel.CCTV },
  { type: MapMarkerType.BELL, label: SafetySpotLabel.BELL },
  { type: MapMarkerType.STORE, label: SafetySpotLabel.STORE },
  { type: MapMarkerType.POLICE, label: SafetySpotLabel.POLICE },
  { type: MapMarkerType.SAFEHOUSE, label: SafetySpotLabel.SAFEHOUSE },
  { type: MapMarkerType.LAMP, label: SafetySpotLabel.LAMP },
  { type: MapMarkerType.SECURITY_LAMP, label: SafetySpotLabel.SECURITY_LAMP },
];

const NO_SCORE_TYPES: Record<SafetyItemName, MapMarkerType[]> = {
  [SafetyItemName.CCTV]: [MapMarkerType.CCTV],
  [SafetyItemName.LAMP]: [MapMarkerType.LAMP, MapMarkerType.SECURITY_LAMP],
  [SafetyItemName.BELL]: [MapMarkerType.BELL],
  [SafetyItemName.SAFEHOUSE]: [MapMarkerType.SAFEHOUSE],
  [SafetyItemName.POLICE]: [MapMarkerType.POLICE],
  [SafetyItemName.SAFE_PATH]: [],
};

function getTypesWithoutData(noScoreItems: SafetyItemName[]): MapMarkerType[] {
  const types: MapMarkerType[] = [];
  for (const item of noScoreItems) {
    types.push(...NO_SCORE_TYPES[item]);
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

export function countSafetySpots(markers: RouteMarker[], noScoreItems: SafetyItemName[]): SafetySpotCount[] {
  const noDataTypes: MapMarkerType[] = getTypesWithoutData(noScoreItems);
  const counts: SafetySpotCount[] = [];
  for (const spot of COUNTED_SPOTS) {
    const count: number = countMarkersOfType(markers, spot.type);
    const hasData: boolean = !noDataTypes.includes(spot.type);
    counts.push({ type: spot.type, label: spot.label, hasData, count });
  }
  return counts;
}

export function getSafetyNoDataNote(noScoreItems: SafetyItemName[]): string {
  const noDataTypes: MapMarkerType[] = getTypesWithoutData(noScoreItems);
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
