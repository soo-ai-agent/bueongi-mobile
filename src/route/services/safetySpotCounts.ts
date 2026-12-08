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
  return unscoredItems.flatMap((item: SafetyItemName): MapMarkerType[] => UNSCORED_TYPES[item]);
}

export function countSafetySpots(markers: RouteMarker[], unscoredItems: SafetyItemName[]): SafetySpotCount[] {
  const noDataTypes: MapMarkerType[] = typesWithoutData(unscoredItems);
  const counts: SafetySpotCount[] = [];
  for (const spot of COUNTED) {
    const count: number = markers.filter((marker: RouteMarker): boolean => marker.type === spot.type).length;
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
