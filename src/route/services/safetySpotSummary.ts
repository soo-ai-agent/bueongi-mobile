import { MapMarkerType } from "../../common/enums/map";
import type { RouteOption } from "../../common/types/types";
import {
  overlapTextOf, RouteDetailLabel, sourceBasedOnOf, spotTotalOf, unscoredNoteOf
} from "../enums/routeDetail";
import { buildUnscoredItemsNotice } from "../lib/unscoredItemsNotice";
import type { SafetySpotSummary } from "../types/safetySpotSummary";
import { countSafetySpots, totalSafetySpots } from "./safetySpotCounts";
import type { SafetySpotCount } from "./safetySpotCounts";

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
    notes.push(RouteDetailLabel.SAFEHOUSE_NOTE);
  }
  const unscoredNotice: string = buildUnscoredItemsNotice(option.scoreDetail.unscoredItems);
  if (unscoredNotice !== "") {
    notes.push(unscoredNoteOf(unscoredNotice));
  }
  const overlapPercent: number = Math.round(option.scoreDetail.safePathOverlap * 100);
  return {
    counts,
    totalText: spotTotalOf(totalSafetySpots(counts)),
    notes,
    overlapText: overlapPercent > 0 ? overlapTextOf(overlapPercent) : "",
    sourceText: sourceTextOf(option.source.origin, option.source.basedOn),
  };
}
