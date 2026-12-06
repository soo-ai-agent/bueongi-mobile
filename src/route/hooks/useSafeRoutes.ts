import { skipToken, useQuery } from "@tanstack/react-query";
import type { QueryFunction, QueryFunctionContext, SkipToken, UseQueryResult } from "@tanstack/react-query";
import { routesErrorOf } from "../services/routeComparison";
import { searchSafeRoutes } from "../services/safeRoutes";
import type { LatLng, NativeDestination, RouteOption } from "../../common/types/types";
import type { DestinationSelection } from "../../place/types/place";
import { OriginStatus } from "../enums/origin";
import { SafetyPreference } from "../enums/routeSearch";
import type { OriginState } from "../types/origin";

const NO_ROUTES: RouteOption[] = [];

export interface SafeRoutes {
  routeOptions: RouteOption[];
  isRoutesLoading: boolean;
  routesError: string;
  canRetry: boolean;
  reload: () => void;
}

export function useSafeRoutes(
  originState: OriginState,
  destination: DestinationSelection,
  canRequestRoute: boolean,
): SafeRoutes {
  let queryFn: QueryFunction<RouteOption[]> | SkipToken = skipToken;
  if (originState.status === OriginStatus.READY && destination.isSelected && canRequestRoute) {
    const origin: LatLng = originState.origin.position;
    const selected: NativeDestination = destination.destination;
    queryFn = ({ signal }: QueryFunctionContext): Promise<RouteOption[]> =>
      searchSafeRoutes(origin, selected, { safetyPreference: SafetyPreference.SAFE, signal });
  }
  const isQueryEnabled: boolean = queryFn !== skipToken;
  const { data, isFetching, isError, error, refetch }: UseQueryResult<RouteOption[]> = useQuery<RouteOption[]>({
    queryKey: ["safe-routes", originState, destination],
    queryFn,
  });

  const routeOptions: RouteOption[] = data ?? NO_ROUTES;
  const isEmptyResult: boolean = isQueryEnabled && !isFetching && routeOptions.length === 0;

  return {
    routeOptions,
    isRoutesLoading: isQueryEnabled && isFetching,
    routesError: routesErrorOf(isError, error, canRequestRoute, isEmptyResult),
    canRetry: isQueryEnabled,
    reload: (): void => {
      if (isQueryEnabled) {
        void refetch();
      }
    },
  };
}
