import { skipToken, useQuery } from "@tanstack/react-query";
import type { QueryFunction, QueryFunctionContext, SkipToken, UseQueryResult } from "@tanstack/react-query";
import { getRoutesError } from "../services/routeComparison";
import { searchSafeRoutes } from "../services/safeRoutes";
import type { LatLng, NativeDestination, RouteOption, DestinationSelection } from "../../common/types/types";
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

function getRouteQuery(
  originState: OriginState,
  destination: DestinationSelection,
  canRequestRoute: boolean,
  searchRequest: RouteSearchRequest,
): QueryFunction<RouteOption[]> | SkipToken {
  if (originState.status !== OriginStatus.READY) {
    return skipToken;
  }
  if (!destination.isSelected) {
    return skipToken;
  }
  if (!canRequestRoute) {
    return skipToken;
  }

  const origin: LatLng = originState.origin.position;
  const selected: NativeDestination = destination.destination;
  const isSafeBasis: boolean = searchRequest.basis === RouteSearchBasis.SAFE;
  return ({ signal }: QueryFunctionContext): Promise<RouteOption[]> => {
    if (isSafeBasis) {
      return searchSafeRoutes(origin, selected, { safetyPreference: SafetyPreference.SAFE, signal });
    }
    return searchSafeRoutes(origin, selected, { signal });
  };
}

/**
 * 출발지와 목적지가 정해지면 안전 경로를 조회합니다.
 *
 * @param originState 출발지 상태
 * @param destination 목적지
 * @param canRequestRoute 조회해도 되는지
 * @param searchRequest 탐색 기준과 시도 횟수
 * @returns 경로 목록, 조회 중 여부, 오류 문구, 다시 시도 가능 여부
 */
export function useSafeRoutes(
  originState: OriginState,
  destination: DestinationSelection,
  canRequestRoute: boolean,
  searchRequest: RouteSearchRequest,
): SafeRoutes {
  const queryFn: QueryFunction<RouteOption[]> | SkipToken = getRouteQuery(
    originState,
    destination,
    canRequestRoute,
    searchRequest,
  );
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
    routesError: getRoutesError(isError, error, canRequestRoute, isEmptyResult),
    canRetry: isQueryEnabled,
  };
}
