import { useRef } from "react";
import type { LatLng, NativeDestination, RouteOption } from "../../common/types/types";
import { projectOntoPath } from "../../common/utils/geo";
import { pickRerouteRoute } from "../lib/routeProgress";
import { fetchSafeRoutes } from "../api/routes";
import { RouteType } from "../../common/enums/route";
import type { UserLocationFix } from "../../common/lib/locationStore";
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

/**
 * 이탈로 볼 거리 — 고정 40m 로만 재면 도심에서 오차가 그만큼 낀 fix 가 이탈로 읽혀
 * 실제로는 경로 위에 있는데 경로가 통째로 갈아끼워진다. 그래서 오차 반경만큼 기준을 넓힌다.
 */
function offRouteThresholdM(accuracyM: number | undefined): number {
  if (accuracyM === undefined) {
    return OFF_ROUTE_METERS;
  }
  return Math.max(OFF_ROUTE_METERS, accuracyM);
}

export function useOffRouteReroute(
  params: OffRouteRerouteParams,
): (current: LatLng, meta: UserLocationFix) => void {
  const paramsRef = useRef(params);
  paramsRef.current = params;
  const offRouteCountRef = useRef(0);
  const reroutingRef = useRef(false);
  const lastRerouteAtRef = useRef(0);

  const onGeoFixRef =
    useRef<((current: LatLng, meta: UserLocationFix) => void) | undefined>(undefined);
  if (onGeoFixRef.current === undefined) {
    onGeoFixRef.current = (current: LatLng, meta: UserLocationFix) => {
      const { isTripActive, destination, routePath, currentType, onRerouted, onRerouteFailed } =
        paramsRef.current;
      if (!isTripActive || !destination || !routePath || routePath.length < 2) {
        offRouteCountRef.current = 0;
        return;
      }
      const proj = projectOntoPath(routePath, current);
      if (!proj) {
        return;
      }
      if (proj.distanceM <= offRouteThresholdM(meta.accuracyM)) {
        offRouteCountRef.current = 0;
        return;
      }
      offRouteCountRef.current += 1;
      if (offRouteCountRef.current < OFF_ROUTE_CONSECUTIVE) {
        return;
      }
      if (reroutingRef.current || Date.now() - lastRerouteAtRef.current < REROUTE_COOLDOWN_MS) {
        return;
      }

      reroutingRef.current = true;
      void (async () => {
        try {
          const routes: RouteOption[] = await fetchSafeRoutes(current, destination);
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
