import { skipToken, useQuery } from "@tanstack/react-query";
import type { QueryFunction, QueryFunctionContext, SkipToken, UseQueryResult } from "@tanstack/react-query";
import { RouteSearchUnavailableError } from "../api/routes";
import { searchSafeRoutes } from "../services/safeRoutes";
import type { LatLng, NativeDestination, RouteOption } from "../../common/types/types";
import type { DestinationSelection } from "../../place/types/place";
import { OriginStatus } from "../enums/origin";
import { SafetyPreference, RouteSearchMessages } from "../enums/routeSearch";
import type { OriginState } from "../types/origin";

export interface SafeRoutes {
  routeOptions: RouteOption[];
  isRoutesLoading: boolean;
  routesError: string;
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
  const { data, isLoading, isError, error, refetch }: UseQueryResult<RouteOption[]> = useQuery<RouteOption[]>({
    queryKey: ["safe-routes", originState, destination],
    queryFn,
  });

  const routeOptions: RouteOption[] = data ?? [];
  let routesError: string = "";
  if (isError && error instanceof RouteSearchUnavailableError) {
    routesError = RouteSearchMessages.UNAVAILABLE;
  } else if (isError) {
    routesError = RouteSearchMessages.LOAD_FAILED;
  } else if (!canRequestRoute) {
    routesError = RouteSearchMessages.DESTINATION_INVALID;
  } else if (isQueryEnabled && !isLoading && routeOptions.length === 0) {
    routesError = RouteSearchMessages.NOT_FOUND;
  }

  return {
    routeOptions,
    isRoutesLoading: isQueryEnabled && isLoading,
    routesError,
    reload: (): void => {
      if (isQueryEnabled) {
        void refetch();
      }
    },
  };
}
