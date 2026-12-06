import type { RouteOption } from "../../common/types/types";
import type { RouteNameLabel, RouteSheetStatus } from "../enums/routeComparison";
import type { RouteSearchBasis } from "../enums/routeSearch";
import type { SafetySpotCount } from "./safetySpot";

export interface RouteSearchRequest {
  basis: RouteSearchBasis;
  attempt: number;
}

export type RouteSheet =
  | { status: RouteSheetStatus.ORIGIN_NEEDED; isLocating: boolean; errorMessage: string }
  | { status: RouteSheetStatus.LOADING }
  | { status: RouteSheetStatus.FAILED; message: string; canRetry: boolean }
  | { status: RouteSheetStatus.ROUTES; noDataNote: string };

export type PreviewRoute = { hasRoute: true; route: RouteOption } | { hasRoute: false };

export interface RouteTime {
  value: string;
  unit: string;
}

export interface RouteCard {
  option: RouteOption;
  name: RouteNameLabel;
  time: RouteTime;
  isActive: boolean;
  isRecommended: boolean;
  safetySpots: SafetySpotCount[];
}
