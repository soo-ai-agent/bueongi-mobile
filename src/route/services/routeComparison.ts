import type { RouteOption, DestinationSelection } from "../../common/types/types";
import { RouteType } from "../../common/enums/route";
import type { MapAlternativeRoute } from "../../map/types/map";
import { RouteSearchUnavailableError } from "../api/routes";
import { OriginStatus } from "../enums/origin";
import { getOriginFrom, getRouteName, RouteSheetStatus, RouteTimeUnit } from "../enums/routeComparison";
import { RouteSearchMessages } from "../enums/routeSearch";
import { getOriginLabel } from "../lib/origin";
import { hasValidCoordinates } from "../lib/pathGeometry";
import type { OriginState } from "../types/origin";
import type { PreviewRoute, RouteCard, RouteSheet, RouteTime } from "../types/routeComparison";
import { countSafetySpots, getSafetyNoDataNote } from "./safetySpotCounts";

export function canRequestRouteTo(destination: DestinationSelection): boolean {
  return destination.isSelected && hasValidCoordinates(destination.destination);
}

export function getDestinationName(destination: DestinationSelection): string {
  if (destination.isSelected) {
    return destination.destination.name;
  }
  return "";
}

export function getComparisonOriginText(originState: OriginState): string {
  const originLabel: string = getOriginLabel(originState);
  if (originState.status === OriginStatus.READY) {
    return getOriginFrom(originLabel);
  }
  return originLabel;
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

export function getRoutesError(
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

function getSearchedRouteSheet(
  isRoutesLoading: boolean,
  routeOptions: RouteOption[],
  routesError: string,
  canRetry: boolean,
): RouteSheet {
  if (isRoutesLoading) {
    return { status: RouteSheetStatus.LOADING };
  }
  if (routeOptions.length === 0) {
    return { status: RouteSheetStatus.FAILED, message: routesError, canRetry };
  }
  const noDataNote: string = getSafetyNoDataNote(routeOptions[0].scoreDetail.unscoredItems);
  return { status: RouteSheetStatus.ROUTES, noDataNote };
}

export function getRouteSheet(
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
      return getSearchedRouteSheet(isRoutesLoading, routeOptions, routesError, canRetry);
    default: {
      const unhandled: never = originState;
      return unhandled;
    }
  }
}

export function getRouteTime(time: string): RouteTime {
  if (time.endsWith(RouteTimeUnit.MINUTE)) {
    return { value: time.slice(0, -RouteTimeUnit.MINUTE.length), unit: RouteTimeUnit.MINUTE };
  }
  return { value: time, unit: "" };
}

function isPreviewRoute(option: RouteOption, previewRoute: PreviewRoute): boolean {
  if (!previewRoute.hasRoute) {
    return false;
  }
  return option.id === previewRoute.route.id;
}

function getRouteCard(option: RouteOption, previewRoute: PreviewRoute): RouteCard {
  return {
    option,
    name: getRouteName(option.type),
    time: getRouteTime(option.time),
    isActive: isPreviewRoute(option, previewRoute),
    isRecommended: option.type === RouteType.SAFE,
    safetySpots: countSafetySpots(option.markers, option.scoreDetail.unscoredItems),
  };
}

export function getRouteCards(routeOptions: RouteOption[], previewRoute: PreviewRoute): RouteCard[] {
  const cards: RouteCard[] = [];
  for (const option of routeOptions) {
    const card: RouteCard = getRouteCard(option, previewRoute);
    cards.push(card);
  }
  return cards;
}

export function getAlternativeRoutes(routeOptions: RouteOption[], previewRoute: PreviewRoute): MapAlternativeRoute[] {
  const alternatives: MapAlternativeRoute[] = [];
  for (const option of routeOptions) {
    const isSelected: boolean = isPreviewRoute(option, previewRoute);
    if (!isSelected) {
      alternatives.push({ id: option.id, path: option.path, label: option.time });
    }
  }
  return alternatives;
}

export function getSelectedRouteLabel(previewRoute: PreviewRoute): string {
  if (previewRoute.hasRoute) {
    return previewRoute.route.time;
  }
  return "";
}
