import { useRef } from "react";
import type { LatLng, NativeDestination, RouteOption } from "../../common/types/types";
import { projectOntoPath } from "../../common/utils/geo";
import { pickRerouteRoute } from "../lib/routeProgress";
import { fetchSafeRoutes } from "../api/routes";
import { RouteType } from "../../common/enums/route";
import type { UserLocationFix } from "../../common/lib/locationStore";

const OFF_ROUTE_METERS: number = 40;
const OFF_ROUTE_STREAK: number = 2;
const REROUTE_COOLDOWN_MS: number = 20_000;

interface OffRouteRerouteParams {
  destination: NativeDestination;
  routePath: LatLng[];
  currentType: RouteType;
  onRerouted: (next: RouteOption, current: LatLng) => void;
  onRerouteFailed: () => void;
}

export function useOffRouteReroute(params: OffRouteRerouteParams): (current: LatLng, fix: UserLocationFix) => void {
  const { destination, routePath, currentType, onRerouted, onRerouteFailed } = params;
  const offRouteStreakRef = useRef(0);
  const requestingRef = useRef(false);
  const lastRequestAtRef = useRef(0);

  const requestNewRoute = async (current: LatLng): Promise<void> => {
    requestingRef.current = true;
    try {
      const routes: RouteOption[] = await fetchSafeRoutes(current, destination, { reroute: true });
      const next = pickRerouteRoute(routes, currentType);
      if (next) {
        onRerouted(next, current);
      } else {
        onRerouteFailed();
      }
    } catch {
      onRerouteFailed();
    } finally {
      offRouteStreakRef.current = 0;
      lastRequestAtRef.current = Date.now();
      requestingRef.current = false;
    }
  };

  return (current: LatLng, fix: UserLocationFix) => {
    if (routePath.length < 2) {
      offRouteStreakRef.current = 0;
      return;
    }

    const onPath = projectOntoPath(routePath, current);
    if (!onPath) {
      return;
    }

    const allowedM = Math.max(OFF_ROUTE_METERS, fix.accuracyM ?? 0);
    if (onPath.distanceM <= allowedM) {
      offRouteStreakRef.current = 0;
      return;
    }

    offRouteStreakRef.current += 1;
    if (offRouteStreakRef.current < OFF_ROUTE_STREAK) {
      return;
    }
    if (requestingRef.current) {
      return;
    }
    if (Date.now() - lastRequestAtRef.current < REROUTE_COOLDOWN_MS) {
      return;
    }

    void requestNewRoute(current);
  };
}
