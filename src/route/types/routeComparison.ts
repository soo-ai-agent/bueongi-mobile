import type { RouteOption } from "../../common/types/types";
import type { RouteSheetStatus } from "../enums/routeComparison";
import type { SafetySpotCount } from "../services/safetySpotCounts";

export type RouteSheet =
  | { status: RouteSheetStatus.ORIGIN_NEEDED; isLocating: boolean; errorMessage: string }
  | { status: RouteSheetStatus.LOADING }
  | { status: RouteSheetStatus.FAILED; message: string }
  | { status: RouteSheetStatus.ROUTES };

export interface RouteCard {
  option: RouteOption;
  isActive: boolean;
  hasScore: boolean;
  safetySpots: SafetySpotCount[];
}
