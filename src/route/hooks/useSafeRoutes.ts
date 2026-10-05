import { useQuery } from "@tanstack/react-query";
import { fetchSafeRoutes, RouteSearchUnavailableError } from "../api/routes";
import type { LatLng, NativeDestination, RouteOption } from "../../common/types/types";
import { SafetyPreference } from "../../common/enums/route";
import { RouteSearchMessages } from "../enums/routeSearch";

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
    routesError = RouteSearchMessages.UNAVAILABLE;
  } else if (isError) {
    routesError = RouteSearchMessages.LOAD_FAILED;
  } else if (enabled && !isLoading && routeOptions.length === 0) {
    routesError = RouteSearchMessages.NOT_FOUND;
  }

  return {
    routeOptions,
    routesLoading: enabled && isLoading,
    routesError,
    reload: () => void refetch(),
  };
}
