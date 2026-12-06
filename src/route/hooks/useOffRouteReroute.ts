import { useRef } from "react";
import type { RefObject } from "react";
import type { LatLng, NativeDestination, RouteOption } from "../../common/types/types";
import { findClosestPointOnPath } from "../lib/pathGeometry";
import type { ClosestPointOnPath } from "../lib/pathGeometry";
import { pickRerouteRoute } from "../services/routeProgress";
import { searchSafeRoutes } from "../services/safeRoutes";
import { RouteType } from "../../common/enums/route";
import type { LocationInfo } from "../../common/lib/userLocationManager";

const OFF_ROUTE_METERS: number = 40;
const OFF_ROUTE_CONFIRM_SAMPLES: number = 2;
const REROUTE_COOLDOWN_MS: number = 20_000;

interface OffRouteRerouteParams {
  destination: NativeDestination;
  routePath: LatLng[];
  currentType: RouteType;
  onRerouted: (next: RouteOption, current: LatLng) => void;
  onRerouteFailed: () => void;
  onBackOnRoute: () => void;
}

export type OffRouteReroute = (current: LatLng, info: LocationInfo, pathProgressIndex: number) => void;

export function useOffRouteReroute(params: OffRouteRerouteParams): OffRouteReroute {
  const {
    destination, routePath, currentType, onRerouted, onRerouteFailed, onBackOnRoute
  }: OffRouteRerouteParams = params;
  const offRouteSampleCountRef: RefObject<number> = useRef<number>(0);
  const isRequestingRef: RefObject<boolean> = useRef<boolean>(false);
  const lastRequestAtRef: RefObject<number> = useRef<number>(0);

  const requestNewRoute = async (current: LatLng): Promise<void> => {
    isRequestingRef.current = true;
    try {
      const routes: RouteOption[] = await searchSafeRoutes(current, destination, { reroute: true });
      const next: RouteOption | undefined = pickRerouteRoute(routes, currentType);
      if (next) {
        onRerouted(next, current);
      } else {
        onRerouteFailed();
      }
    } catch {
      onRerouteFailed();
    } finally {
      offRouteSampleCountRef.current = 0;
      lastRequestAtRef.current = Date.now();
      isRequestingRef.current = false;
    }
  };

  return (current: LatLng, info: LocationInfo, pathProgressIndex: number): void => {
    if (routePath.length < 2) {
      offRouteSampleCountRef.current = 0;
      return;
    }

    const closestPoint: ClosestPointOnPath | undefined = findClosestPointOnPath(routePath, current, pathProgressIndex);
    if (!closestPoint) {
      return;
    }

    const allowedMeters: number = Math.max(OFF_ROUTE_METERS, info.accuracy);
    if (closestPoint.distanceMeters <= allowedMeters) {
      offRouteSampleCountRef.current = 0;
      onBackOnRoute();
      return;
    }

    offRouteSampleCountRef.current += 1;
    if (offRouteSampleCountRef.current < OFF_ROUTE_CONFIRM_SAMPLES) {
      return;
    }
    if (isRequestingRef.current) {
      return;
    }
    if (Date.now() - lastRequestAtRef.current < REROUTE_COOLDOWN_MS) {
      return;
    }

    void requestNewRoute(current);
  };
}
