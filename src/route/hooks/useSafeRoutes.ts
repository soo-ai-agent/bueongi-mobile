import { skipToken, useQuery } from "@tanstack/react-query";
import type { QueryFunction, QueryFunctionContext, SkipToken, UseQueryResult } from "@tanstack/react-query";
import { routesErrorOf } from "../services/routeComparison";
import { searchSafeRoutes } from "../services/safeRoutes";
import type { LatLng, NativeDestination, RouteOption } from "../../common/types/types";
import type { DestinationSelection } from "../../place/types/place";
import { OriginStatus } from "../enums/origin";
import { RouteSearchBasis, SafetyPreference } from "../enums/routeSearch";
import type { OriginState } from "../types/origin";
import type { RouteSearchRequest } from "../types/routeComparison";

const NO_ROUTES: RouteOption[] = [];

export interface SafeRoutes {
  routeOptions: RouteOption[];
  isRoutesLoading: boolean;
  routesError: string;
  canRetry: boolean;
}

export function useSafeRoutes(
  originState: OriginState,
  destination: DestinationSelection,
  canRequestRoute: boolean,
  searchRequest: RouteSearchRequest,
): SafeRoutes {
  let queryFn: QueryFunction<RouteOption[]> | SkipToken = skipToken;
  if (originState.status === OriginStatus.READY && destination.isSelected && canRequestRoute) {
    const origin: LatLng = originState.origin.position;
    const selected: NativeDestination = destination.destination;
    const isSafeBasis: boolean = searchRequest.basis === RouteSearchBasis.SAFE;
    queryFn = ({ signal }: QueryFunctionContext): Promise<RouteOption[]> => {
      if (isSafeBasis) {
        return searchSafeRoutes(origin, selected, { safetyPreference: SafetyPreference.SAFE, signal });
      }
      return searchSafeRoutes(origin, selected, { signal });
    };
  }
  const isQueryEnabled: boolean = queryFn !== skipToken;
  const { data, isFetching, isError, error }: UseQueryResult<RouteOption[]> = useQuery<RouteOption[]>({
    queryKey: ["safe-routes", originState, destination, searchRequest],
    queryFn,
  });

  const routeOptions: RouteOption[] = data ?? NO_ROUTES;
  const isEmptyResult: boolean = isQueryEnabled && !isFetching && routeOptions.length === 0;

  return {
    routeOptions,
    isRoutesLoading: isQueryEnabled && isFetching,
    routesError: routesErrorOf(isError, error, canRequestRoute, isEmptyResult),
    canRetry: isQueryEnabled,
  };
}
