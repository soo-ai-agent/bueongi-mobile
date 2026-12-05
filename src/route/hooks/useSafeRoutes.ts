import { skipToken, useQuery } from "@tanstack/react-query";
import type { QueryFunction, QueryFunctionContext, SkipToken, UseQueryResult } from "@tanstack/react-query";
import { RouteSearchUnavailableError } from "../api/routes";
import { searchSafeRoutes } from "../services/safeRoutes";
import type { LatLng, NativeDestination, RouteOption } from "../../common/types/types";
import { SafetyPreference, RouteSearchMessages } from "../enums/routeSearch";

export interface SafeRoutes {
  routeOptions: RouteOption[];
  isRoutesLoading: boolean;
  routesError: string;
  reload: () => void;
}

export function useSafeRoutes(
  origin: LatLng | undefined,
  destination: NativeDestination | undefined,
  canRequestRoute: boolean,
): SafeRoutes {
  let queryFn: QueryFunction<RouteOption[]> | SkipToken = skipToken;
  if (origin && destination && canRequestRoute) {
    queryFn = ({ signal }: QueryFunctionContext): Promise<RouteOption[]> =>
      searchSafeRoutes(origin, destination, { safetyPreference: SafetyPreference.SAFE, signal });
  }
  const isQueryEnabled: boolean = queryFn !== skipToken;
  const { data, isFetching, isLoading, isError, error, refetch }: UseQueryResult<RouteOption[]> = useQuery<RouteOption[]>({
    queryKey: ["safe-routes", origin, destination],
    queryFn,
  });

  const routeOptions: RouteOption[] = data ?? [];
  let routesError: string = "";
  if (isError && error instanceof RouteSearchUnavailableError) {
    routesError = RouteSearchMessages.UNAVAILABLE;
  } else if (isError) {
    routesError = RouteSearchMessages.LOAD_FAILED;
  } else if (isQueryEnabled && !isFetching && routeOptions.length === 0) {
    routesError = RouteSearchMessages.NOT_FOUND;
  }

  return {
    routeOptions,
    isRoutesLoading: isQueryEnabled && isLoading,
    routesError,
    reload: (): void => void refetch(),
  };
}
