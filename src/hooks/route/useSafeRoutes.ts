import { useEffect, useState } from "react";
import { fetchSafeRoutes } from "../../api/route/routes";
import type { LatLng, NativeDestination, RouteOption } from "../../types/common/types";
import { SafetyPreference } from "../../enums/route/route";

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
  const [routeOptions, setRouteOptions] = useState<RouteOption[]>([]);
  const [routesLoading, setRoutesLoading] = useState(false);
  const [routesError, setRoutesError] = useState("");
  const [reloadNonce, setReloadNonce] = useState(0);

  useEffect(() => {
    if (!origin || !destination || !canRequestRoute) {
      setRouteOptions([]);
      setRoutesLoading(false);
      setRoutesError("");
      return;
    }

    const controller: AbortController = new AbortController();
    let active: boolean = true;
    setRouteOptions([]);
    setRoutesLoading(true);
    setRoutesError("");

    fetchSafeRoutes(origin, destination, {
      safetyPreference: SafetyPreference.SAFE,
      signal: controller.signal,
    })
      .then((routes) => {
        if (!active) {
          return;
        }
        setRouteOptions(routes);
        if (routes.length === 0) {
          setRoutesError("경로를 찾지 못했어요. 잠시 후 다시 시도해 주세요.");
        }
      })
      .catch((error) => {
        if (!active || controller.signal.aborted) {
          return;
        }
        console.warn("[경로 비교 실패]", error);
        setRouteOptions([]);
        setRoutesError("경로를 불러올 수 없어요. 잠시 후 다시 시도해 주세요.");
      })
      .finally(() => {
        if (active && !controller.signal.aborted) {
          setRoutesLoading(false);
        }
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [origin, destination, canRequestRoute, reloadNonce]);

  const reload = (): void => setReloadNonce((n) => n + 1);

  return { routeOptions, routesLoading, routesError, reload };
}
