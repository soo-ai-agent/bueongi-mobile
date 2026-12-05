import { useQuery } from "@tanstack/react-query";
import { fetchSafeRoutes, RouteSearchUnavailableError } from "../api/routes";
import type { LatLng, NativeDestination } from "../../common/types/types";
import { SafetyPreference, RouteSearchMessages } from "../enums/routeSearch";

export function useSafeRoutes(
  origin: LatLng | undefined,
  destination: NativeDestination | undefined,
  canRequestRoute: boolean,
) {
  const isQueryEnabled = Boolean(origin && destination && canRequestRoute);
  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["safe-routes", origin, destination],
    queryFn: ({ signal }) =>
      fetchSafeRoutes(origin as LatLng, destination as NativeDestination, {
        safetyPreference: SafetyPreference.SAFE, signal
      }),
    enabled: isQueryEnabled,
  });

  const routeOptions = data ?? [];
  let routesError = "";
  if (isError && error instanceof RouteSearchUnavailableError) {
    routesError = RouteSearchMessages.UNAVAILABLE;
  } else if (isError) {
    routesError = RouteSearchMessages.LOAD_FAILED;
  } else if (isQueryEnabled && !isLoading && routeOptions.length === 0) {
    routesError = RouteSearchMessages.NOT_FOUND;
  }

  return {
    routeOptions,
    isRoutesLoading: isQueryEnabled && isLoading,
    routesError,
    reload: () => void refetch(),
  };
}
