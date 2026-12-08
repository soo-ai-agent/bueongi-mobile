import type { RouteOption, DestinationSelection } from "../../common/types/types";
import { RouteType } from "../../common/enums/route";
import type { MapAlternativeRoute } from "../../map/types/map";
import { RouteSearchUnavailableError } from "../api/routes";
import { OriginStatus } from "../enums/origin";
import { originFromOf, routeNameOf, RouteSheetStatus, RouteTimeUnit } from "../enums/routeComparison";
import { RouteSearchMessages } from "../enums/routeSearch";
import { originLabelOf } from "../lib/origin";
import { hasValidCoordinates } from "../lib/pathGeometry";
import type { OriginState } from "../types/origin";
import type { PreviewRoute, RouteCard, RouteSheet, RouteTime } from "../types/routeComparison";
import { countSafetySpots, safetyNoDataNoteOf } from "./safetySpotCounts";

export function canRequestRouteTo(destination: DestinationSelection): boolean {
  return destination.isSelected && hasValidCoordinates(destination.destination);
}

export function destinationNameOf(destination: DestinationSelection): string {
  if (destination.isSelected) {
    return destination.destination.name;
  }
  return "";
}

export function comparisonOriginTextOf(originState: OriginState): string {
  const originLabel: string = originLabelOf(originState);
  if (originState.status === OriginStatus.READY) {
    return originFromOf(originLabel);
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

function searchedRouteSheetOf(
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
  const noDataNote: string = safetyNoDataNoteOf(routeOptions[0].scoreDetail.unscoredItems);
  return { status: RouteSheetStatus.ROUTES, noDataNote };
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
      return searchedRouteSheetOf(isRoutesLoading, routeOptions, routesError, canRetry);
    default: {
      const unhandled: never = originState;
      return unhandled;
    }
  }
}

export function routeTimeOf(time: string): RouteTime {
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

function routeCardOf(option: RouteOption, previewRoute: PreviewRoute): RouteCard {
  return {
    option,
    name: routeNameOf(option.type),
    time: routeTimeOf(option.time),
    isActive: isPreviewRoute(option, previewRoute),
    isRecommended: option.type === RouteType.SAFE,
    safetySpots: countSafetySpots(option.markers, option.scoreDetail.unscoredItems),
  };
}

export function routeCardsOf(routeOptions: RouteOption[], previewRoute: PreviewRoute): RouteCard[] {
  const cards: RouteCard[] = [];
  for (const option of routeOptions) {
    const card: RouteCard = routeCardOf(option, previewRoute);
    cards.push(card);
  }
  return cards;
}

export function alternativeRoutesOf(routeOptions: RouteOption[], previewRoute: PreviewRoute): MapAlternativeRoute[] {
  const alternatives: MapAlternativeRoute[] = [];
  for (const option of routeOptions) {
    const isSelected: boolean = isPreviewRoute(option, previewRoute);
    if (!isSelected) {
      alternatives.push({ id: option.id, path: option.path, label: option.time });
    }
  }
  return alternatives;
}

export function selectedRouteLabelOf(previewRoute: PreviewRoute): string {
  if (previewRoute.hasRoute) {
    return previewRoute.route.time;
  }
  return "";
}
