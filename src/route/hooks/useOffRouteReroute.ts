import { useEffect, useRef } from "react";
import type { RefObject } from "react";
import type { LatLng, NativeDestination, RouteOption } from "../../common/types/types";
import { findClosestPoint } from "../lib/pathGeometry";
import type { ClosestPointOnPath } from "../lib/pathGeometry";
import { isOffRoute, pickRerouteRoute } from "../services/routeProgress";
import type { RerouteRoute } from "../services/routeProgress";
import { findSafeRoutes } from "../services/safeRoutes";
import { RouteType } from "../../common/enums/route";
import type { LocationInfo } from "../../common/types/location";

const ROUTE_CONFIRM_SAMPLES: number = 2;
const REROUTE_COOLDOWN_MS: number = 20_000;

interface OffRouteRerouteParams {
  destination: NativeDestination;
  routePath: LatLng[];
  currentType: RouteType;
  onRerouteStarted: () => void;
  onRerouted: (next: RouteOption, current: LatLng) => void;
  onRerouteFailed: () => void;
  onBackOnRoute: () => void;
}

export interface OffRouteReroute {
  rerouteIfOffRoute: (current: LatLng, info: LocationInfo, pathProgressIndex: number) => void;
  stopRerouteRequest: () => void;
}

/**
 * 경로를 벗어난 위치가 이어지면 새 경로를 요청합니다.
 *
 * @param params 현재 경로와 재탐색 결과 핸들러
 * @returns 이탈 검사 함수와 재탐색 취소 함수
 */
export function useOffRouteReroute(params: OffRouteRerouteParams): OffRouteReroute {
  const {
    destination, routePath, currentType, onRerouteStarted, onRerouted, onRerouteFailed, onBackOnRoute
  }: OffRouteRerouteParams = params;
  const offRouteSampleCountRef: RefObject<number> = useRef<number>(0);
  const onRouteSampleCountRef: RefObject<number> = useRef<number>(0);
  const isRequestingRef: RefObject<boolean> = useRef<boolean>(false);
  const lastRequestAtRef: RefObject<number> = useRef<number>(0);
  const firstAbort: AbortController = new AbortController();
  const abortRef: RefObject<AbortController> = useRef<AbortController>(firstAbort);

  useEffect(() => {
    abortRef.current = new AbortController();
    return () => abortRef.current.abort();
  }, []);

  const failIfStillOffRoute = (): void => {
    if (onRouteSampleCountRef.current === 0) {
      onRerouteFailed();
    }
  };

  const findNewRoute = async (current: LatLng): Promise<void> => {
    const signal: AbortSignal = abortRef.current.signal;
    isRequestingRef.current = true;
    onRerouteStarted();
    try {
      const routes: RouteOption[] = await findSafeRoutes(current, destination, {
        isSafeFirst: false,
        isReroute: true,
        signal,
      });
      const next: RerouteRoute = pickRerouteRoute(routes, currentType);
      if (next.hasRoute) {
        onRerouted(next.route, current);
      } else {
        failIfStillOffRoute();
      }
    } catch {
      if (!signal.aborted) {
        failIfStillOffRoute();
      }
    } finally {
      offRouteSampleCountRef.current = 0;
      lastRequestAtRef.current = Date.now();
      isRequestingRef.current = false;
    }
  };

  const stopRerouteRequest = (): void => {
    abortRef.current.abort();
    abortRef.current = new AbortController();
  };

  const rerouteIfOffRoute = (current: LatLng, info: LocationInfo, pathProgressIndex: number): void => {
    if (routePath.length < 2) {
      offRouteSampleCountRef.current = 0;
      return;
    }

    const closestPoint: ClosestPointOnPath = findClosestPoint(routePath, current, pathProgressIndex);

    if (!isOffRoute(closestPoint.distanceMeters, info.accuracy)) {
      offRouteSampleCountRef.current = 0;
      onRouteSampleCountRef.current += 1;
      if (onRouteSampleCountRef.current >= ROUTE_CONFIRM_SAMPLES) {
        onBackOnRoute();
      }
      return;
    }

    onRouteSampleCountRef.current = 0;
    offRouteSampleCountRef.current += 1;
    if (offRouteSampleCountRef.current < ROUTE_CONFIRM_SAMPLES) {
      return;
    }
    if (isRequestingRef.current) {
      return;
    }
    const sinceLastRequestMs: number = Date.now() - lastRequestAtRef.current;
    const isCoolingDown: boolean = sinceLastRequestMs < REROUTE_COOLDOWN_MS;
    if (isCoolingDown) {
      return;
    }

    void findNewRoute(current);
  };

  return { rerouteIfOffRoute, stopRerouteRequest };
}
