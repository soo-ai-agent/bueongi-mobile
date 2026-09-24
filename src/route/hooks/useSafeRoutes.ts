import { useQuery } from "@tanstack/react-query";
import { fetchSafeRoutes, RouteSearchUnavailableError } from "../api/routes";
import type { LatLng, NativeDestination, RouteOption } from "../../common/types/types";
import { SafetyPreference } from "../../common/enums/route";

interface SafeRoutesState {
  routeOptions: RouteOption[];
  routesLoading: boolean;
  routesError: string;
  reload: () => void;
}
export function useSafeRoutes(
  origin: LatLng | undefined,
  destination: NativeDestination | undefined,
  canRequestRoute: boolean,
): SafeRoutesState {
  const enabled: boolean = Boolean(origin && destination && canRequestRoute);
  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["safe-routes", origin, destination],
    queryFn: ({ signal }) =>
      fetchSafeRoutes(origin as LatLng, destination as NativeDestination, {
        safetyPreference: SafetyPreference.SAFE, signal
      }),
    enabled,
  });

  const routeOptions: RouteOption[] = data ?? [];
  let routesError: string = "";
  if (isError && error instanceof RouteSearchUnavailableError) {
    routesError = "지금은 경로 탐색이 안 돼요. 잠시 후에도 계속되면 관리자에게 문의해 주세요.";
  } else if (isError) {
    routesError = "경로를 불러올 수 없어요. 잠시 후 다시 시도해 주세요.";
  } else if (enabled && !isLoading && routeOptions.length === 0) {
    routesError = "경로를 찾지 못했어요. 잠시 후 다시 시도해 주세요.";
  }

  return {
    routeOptions,
    routesLoading: enabled && isLoading,
    routesError,
    reload: () => void refetch(),
  };
}
