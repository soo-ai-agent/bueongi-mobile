import type { RouteOption } from "../../common/types/types";
import type { RouteType } from "../../common/enums/route";
import type { DestinationSelection } from "../../place/types/place";
import { RouteSearchUnavailableError } from "../api/routes";
import { OriginStatus } from "../enums/origin";
import { RouteSheetStatus } from "../enums/routeComparison";
import { RouteSearchMessages } from "../enums/routeSearch";
import { endpointsOf } from "../enums/routeText";
import { originLabelOf } from "../lib/origin";
import { hasValidCoordinates } from "../lib/pathGeometry";
import type { OriginState } from "../types/origin";
import type { PreviewRoute, RouteCard, RouteSheet } from "../types/routeComparison";
import type { SafetySpotCount } from "../types/safetySpot";
import { hasSafetyScore } from "./routeScore";
import { countSafetySpots } from "./safetySpotCounts";

export function canRequestRouteTo(destination: DestinationSelection): boolean {
  return destination.isSelected && hasValidCoordinates(destination.destination);
}

export function destinationNameOf(destination: DestinationSelection): string {
  return destination.isSelected ? destination.destination.name : "";
}

export function comparisonEndpointsOf(originState: OriginState, destination: DestinationSelection): string {
  return endpointsOf(originLabelOf(originState), destinationNameOf(destination));
}

export function pickPreviewRoute(routeOptions: RouteOption[], previewType: RouteType): PreviewRoute {
  if (routeOptions.length === 0) {
    return { hasRoute: false };
  }
  for (const option of routeOptions) {
    if (option.type === previewType) {
      return { hasRoute: true, route: option };
    }
  }
  return { hasRoute: true, route: routeOptions[0] };
}

export function routesErrorOf(
  isError: boolean,
  error: unknown,
  canRequestRoute: boolean,
  isEmptyResult: boolean,
): string {
  if (isError && error instanceof RouteSearchUnavailableError) {
    return RouteSearchMessages.UNAVAILABLE;
  }
  if (isError) {
    return RouteSearchMessages.LOAD_FAILED;
  }
  if (!canRequestRoute) {
    return RouteSearchMessages.DESTINATION_INVALID;
  }
  if (isEmptyResult) {
    return RouteSearchMessages.NOT_FOUND;
  }
  return "";
}

export function routeSheetOf(
  originState: OriginState,
  isRoutesLoading: boolean,
  routeOptions: RouteOption[],
  routesError: string,
  canRetry: boolean,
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
      if (routeOptions.length > 0) {
        return { status: RouteSheetStatus.ROUTES };
      }
      return { status: RouteSheetStatus.FAILED, message: routesError, canRetry };
    default: {
      const unhandled: never = originState;
      return unhandled;
    }
  }
}

function routeCardOf(option: RouteOption, previewRoute: PreviewRoute): RouteCard {
  return {
    option,
    isActive: previewRoute.hasRoute && option.id === previewRoute.route.id,
    hasScore: hasSafetyScore(option),
    safetySpots: countSafetySpots(option.markers).filter((spot: SafetySpotCount): boolean => spot.count > 0),
  };
}

export function routeCardsOf(routeOptions: RouteOption[], previewRoute: PreviewRoute): RouteCard[] {
  const cards: RouteCard[] = [];
  for (const option of routeOptions) {
    cards.push(routeCardOf(option, previewRoute));
  }
  return cards;
}
