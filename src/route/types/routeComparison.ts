import type { RouteOption } from "../../common/types/types";
import type { RouteSheetStatus } from "../enums/routeComparison";
import type { SafetySpotCount } from "./safetySpot";

export type RouteSheet =
  | { status: RouteSheetStatus.ORIGIN_NEEDED; isLocating: boolean; errorMessage: string }
  | { status: RouteSheetStatus.LOADING }
  | { status: RouteSheetStatus.FAILED; message: string; canRetry: boolean }
  | { status: RouteSheetStatus.ROUTES };

export type PreviewRoute = { hasRoute: true; route: RouteOption } | { hasRoute: false };

export interface RouteCard {
  option: RouteOption;
  isActive: boolean;
  isRecommended: boolean;
  hasScore: boolean;
  safetySpots: SafetySpotCount[];
}
