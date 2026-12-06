import { MapMarkerType } from "../../common/enums/map";
import { SafetyItemName } from "../../common/enums/route";
import type { RouteMarker } from "../../common/types/types";
import { noDataNoteOf, SafetyFacilityLabel } from "../enums/safetyFacility";
import type { SafetySpotCount } from "../types/safetySpot";

const COUNTED: { type: MapMarkerType; label: string }[] = [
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

function typesWithoutData(unscoredItems: SafetyItemName[]): MapMarkerType[] {
  const types: MapMarkerType[] = [];
  for (const item of unscoredItems) {
    types.push(...UNSCORED_TYPES[item]);
  }
  return types;
}

export function countSafetySpots(markers: RouteMarker[], unscoredItems: SafetyItemName[]): SafetySpotCount[] {
  const noDataTypes: MapMarkerType[] = typesWithoutData(unscoredItems);
  const counts: SafetySpotCount[] = [];
  for (const spot of COUNTED) {
    let count: number = 0;
    for (const marker of markers) {
      if (marker.type === spot.type) {
        count += 1;
      }
    }
    counts.push({ type: spot.type, label: spot.label, hasData: !noDataTypes.includes(spot.type), count });
  }
  return counts;
}

export function safetyNoDataNoteOf(unscoredItems: SafetyItemName[]): string {
  const noDataTypes: MapMarkerType[] = typesWithoutData(unscoredItems);
  const labels: string[] = [];
  for (const spot of COUNTED) {
    if (noDataTypes.includes(spot.type)) {
      labels.push(spot.label);
    }
  }
  return labels.length === 0 ? "" : noDataNoteOf(labels);
}
