import { useRef } from "react";
import type { LatLng, NativeDestination, RouteOption } from "../../types/common/types";
import { projectOntoPath } from "../../lib/common/geo";
import { pickRerouteRoute } from "../../lib/route/routeProgress";
import { fetchSafeRoutes } from "../../api/route/routes";
import { RouteType } from "../../enums/route/route";
const OFF_ROUTE_METERS: number = 40;
const OFF_ROUTE_CONSECUTIVE: number = 2;
const REROUTE_COOLDOWN_MS: number = 20_000;

export interface OffRouteRerouteParams {
  isTripActive: boolean;
  // 경로가 잡히기 전에도 훅은 호출된다 — 그때는 이탈 판정을 하지 않는다.
  destination: NativeDestination | undefined;
  routePath: LatLng[] | undefined;
  currentType: RouteType;
  onRerouted: (next: RouteOption, current: LatLng) => void;
  onRerouteFailed: () => void;
}

export function useOffRouteReroute(
  params: OffRouteRerouteParams,
): (current: LatLng) => void {
  const paramsRef = useRef(params);
  paramsRef.current = params;
  const offRouteCountRef = useRef(0);
  const reroutingRef = useRef(false);
  const lastRerouteAtRef = useRef(0);

  const onGeoFixRef = useRef<((current: LatLng) => void) | undefined>(
    undefined,
  );
  if (onGeoFixRef.current === undefined) {
    onGeoFixRef.current = (current: LatLng) => {
      const {
        isTripActive,
        destination,
        routePath,
        currentType,
        onRerouted,
        onRerouteFailed,
      } = paramsRef.current;
      if (!isTripActive || !destination || !routePath || routePath.length < 2) {
        offRouteCountRef.current = 0;
        return;
      }
      const proj = projectOntoPath(routePath, current);
      if (!proj) {
        return;
      }
      if (proj.distanceM <= OFF_ROUTE_METERS) {
        offRouteCountRef.current = 0;
        return;
      }
      offRouteCountRef.current += 1;
      if (offRouteCountRef.current < OFF_ROUTE_CONSECUTIVE) {
        return;
      }
      if (
        reroutingRef.current ||
        Date.now() - lastRerouteAtRef.current < REROUTE_COOLDOWN_MS
      ) {
        return;
      }

      reroutingRef.current = true;
      void (async () => {
        try {
          const routes: RouteOption[] = await fetchSafeRoutes(
            current,
            destination,
          );
          const next = pickRerouteRoute(routes, currentType);
          if (next) {
            onRerouted(next, current);
          } else {
            onRerouteFailed();
          }
        } catch {
          onRerouteFailed();
        } finally {
          offRouteCountRef.current = 0;
          lastRerouteAtRef.current = Date.now();
          reroutingRef.current = false;
        }
      })();
    };
  }
  return onGeoFixRef.current;
}
