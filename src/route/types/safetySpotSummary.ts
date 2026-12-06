import type { SafetySpotCount } from "./safetySpot";

export interface SafetySpotSummary {
  counts: SafetySpotCount[];
  totalText: string;
  notes: string[];
  overlapText: string;
  sourceText: string;
}
