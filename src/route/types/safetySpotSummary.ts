import type { SafetySpotCount } from "../services/safetySpotCounts";

export interface SafetySpotSummary {
  counts: SafetySpotCount[];
  totalText: string;
  notes: string[];
  overlapText: string;
  sourceText: string;
}
