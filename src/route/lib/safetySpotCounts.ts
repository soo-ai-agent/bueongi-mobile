import { MapMarkerType } from "../../common/enums/map";
import type { RouteMapPoi } from "../../common/types/types";

export interface SafetySpotCount {
  type: MapMarkerType;
  label: string;
  count: number;
}

/** 경로 화면이 세는 안심시설 — 0 이어도 자리를 지킨다(세어 보고 없는 것과 안 센 것은 다르다). */
const COUNTED: { type: MapMarkerType; label: string }[] = [
  { type: MapMarkerType.CCTV, label: "CCTV" },
  { type: MapMarkerType.BELL, label: "비상벨" },
  { type: MapMarkerType.SAFEHOUSE, label: "안심집" },
  { type: MapMarkerType.POLICE, label: "지구대" },
  { type: MapMarkerType.LAMP, label: "가로등" },
  { type: MapMarkerType.SECURITY_LAMP, label: "보안등" },
];

export function countSafetySpots(markers: RouteMapPoi[]): SafetySpotCount[] {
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
