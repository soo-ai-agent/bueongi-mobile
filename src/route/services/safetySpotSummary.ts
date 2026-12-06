import { MapMarkerType } from "../../common/enums/map";
import type { RouteOption } from "../../common/types/types";
import { noteOf, overlapTextOf, RouteDetailLabel, sourceBasedOnOf, spotTotalOf } from "../enums/routeDetail";
import { buildUnscoredItemsNotice } from "../lib/unscoredItemsNotice";
import type { SafetySpotCount } from "../types/safetySpot";
import type { SafetySpotSummary } from "../types/safetySpotSummary";
import { countSafetySpots, totalSafetySpots } from "./safetySpotCounts";

const PERCENT: number = 100;

function sourceTextOf(sourceOrigin: string, sourceBasedOn: string): string {
  if (sourceOrigin === "" || sourceBasedOn === "") {
    return sourceOrigin;
  }
  return sourceBasedOnOf(sourceOrigin, sourceBasedOn);
}

export function safetySpotSummaryOf(option: RouteOption): SafetySpotSummary {
  const counts: SafetySpotCount[] = countSafetySpots(option.markers);
  const notes: string[] = [];
  const hasSafehouse: boolean = counts.some(
    (spot: SafetySpotCount): boolean => spot.type === MapMarkerType.SAFEHOUSE && spot.count > 0,
  );
  if (hasSafehouse) {
    notes.push(noteOf(RouteDetailLabel.SAFEHOUSE_NOTE));
  }
  const unscoredNotice: string = buildUnscoredItemsNotice(option.scoreDetail.unscoredItems);
  if (unscoredNotice !== "") {
    notes.push(noteOf(unscoredNotice));
  }
  const overlapPercent: number = Math.round(option.scoreDetail.safePathOverlap * PERCENT);
  return {
    counts,
    totalText: spotTotalOf(totalSafetySpots(counts)),
    notes,
    overlapText: overlapPercent > 0 ? overlapTextOf(overlapPercent) : "",
    sourceText: sourceTextOf(option.source.origin, option.source.basedOn),
  };
}
