import type { RouteOption } from "../../common/types/types";
import { RouteType } from "../../common/enums/route";
import { OriginStatus } from "../enums/origin";
import { RouteSheetStatus } from "../enums/routeComparison";
import type { OriginState } from "../types/origin";
import type { RouteCard, RouteSheet } from "../types/routeComparison";
import { countSafetySpots } from "./safetySpotCounts";
import type { SafetySpotCount } from "./safetySpotCounts";

export function hasSafetyScore(option: RouteOption): boolean {
  return option.score > 0;
}

export function routeSheetOf(
  originState: OriginState,
  isRoutesLoading: boolean,
  hasRoutes: boolean,
  routesError: string,
): RouteSheet {
  switch (originState.status) {
    case OriginStatus.LOCATING:
      return { status: RouteSheetStatus.ORIGIN_NEEDED, isLocating: true, errorMessage: "" };
    case OriginStatus.FAILED:
      return { status: RouteSheetStatus.ORIGIN_NEEDED, isLocating: false, errorMessage: originState.message };
    case OriginStatus.READY:
      if (isRoutesLoading) {
        return { status: RouteSheetStatus.LOADING };
      }
      if (hasRoutes) {
        return { status: RouteSheetStatus.ROUTES };
      }
      return { status: RouteSheetStatus.FAILED, message: routesError };
    default: {
      const unhandled: never = originState;
      return unhandled;
    }
  }
}

export function routeCardOf(option: RouteOption, previewType: RouteType): RouteCard {
  return {
    option,
    isActive: option.type === previewType,
    hasScore: hasSafetyScore(option),
    safetySpots: countSafetySpots(option.markers).filter((spot: SafetySpotCount): boolean => spot.count > 0),
  };
}
