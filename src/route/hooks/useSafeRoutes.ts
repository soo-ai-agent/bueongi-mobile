import { useQuery } from "@tanstack/react-query";
import { fetchSafeRoutes } from "../api/routes";
import type { LatLng, NativeDestination, RouteOption } from "../../common/types/types";
import { SafetyPreference } from "../../common/enums/route";

export interface SafeRoutesState {
  routeOptions: RouteOption[];
  routesLoading: boolean;
  routesError: string;
  reload: () => void;
}
export function useSafeRoutes(
  // 위치·목적지가 정해지기 전에도 훅은 호출된다 — 그때는 요청하지 않는다.
  origin: LatLng | undefined,
  destination: NativeDestination | undefined,
  canRequestRoute: boolean,
): SafeRoutesState {
  const enabled: boolean = Boolean(origin && destination && canRequestRoute);
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["safe-routes", origin, destination],
    queryFn: ({ signal }) =>
      fetchSafeRoutes(origin as LatLng, destination as NativeDestination, {
        safetyPreference: SafetyPreference.SAFE, signal
      }),
    enabled,
  });

  const routeOptions: RouteOption[] = data ?? [];
  let routesError: string = "";
  if (isError) {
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
