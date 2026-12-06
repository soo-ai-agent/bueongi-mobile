import { useEffect, useState } from "react";
import type { LatLng, RouteOption } from "../../common/types/types";
import { remainingPath } from "../lib/pathGeometry";
import { arrivalDueAtMsOf } from "../services/lateArrival";
import { routeEtaMinutes } from "../services/routeProgress";

const COUNTDOWN_INTERVAL_MS: number = 60_000;

export interface NavigationRoute {
  routeOption: RouteOption;
  routeOrigin: LatLng;
  pathProgressIndex: number;
  hasRerouteFailed: boolean;
  initialEtaMinutes: number;
  countdownMinutes: number;
  arrivalDueAtMs: number;
  applyReroute: (next: RouteOption, current: LatLng) => void;
  failReroute: () => void;
  clearRerouteFailure: () => void;
  advanceProgress: (current: LatLng) => void;
}

export function useNavigationRoute(initialRoute: RouteOption, origin: LatLng): NavigationRoute {
  const [routeOption, setRouteOption] = useState<RouteOption>(initialRoute);
  const [routeOrigin, setRouteOrigin] = useState<LatLng>(origin);
  const [initialEtaMinutes] = useState<number>(() => routeEtaMinutes(initialRoute));
  const [countdownMinutes, setCountdownMinutes] = useState<number>(initialEtaMinutes);
  const [arrivalDueAtMs, setArrivalDueAtMs] = useState<number>(
    () => arrivalDueAtMsOf(Date.now(), initialEtaMinutes),
  );
  const [hasRerouteFailed, setHasRerouteFailed] = useState<boolean>(false);
  const [pathProgressIndex, setPathProgressIndex] = useState<number>(0);
  const routePath: LatLng[] = routeOption.path;
  const hasSteps: boolean = routeOption.steps.length > 0;

  useEffect(() => {
    if (hasSteps) {
      return;
    }
    const timer: ReturnType<typeof setInterval> = setInterval(() => {
      setCountdownMinutes((previous) => Math.max(0, previous - 1));
    }, COUNTDOWN_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [hasSteps]);

  const applyReroute = (next: RouteOption, current: LatLng): void => {
    setHasRerouteFailed(false);
    setRouteOption(next);
    setRouteOrigin(current);
    setPathProgressIndex(0);
    const nextEtaMinutes: number = routeEtaMinutes(next);
    setCountdownMinutes(nextEtaMinutes);
    setArrivalDueAtMs(arrivalDueAtMsOf(Date.now(), nextEtaMinutes));
  };

  const advanceProgress = (current: LatLng): void => {
    setPathProgressIndex((previous) => remainingPath(routePath, current, previous).segmentIndex);
  };

  return {
    routeOption, routeOrigin, pathProgressIndex, hasRerouteFailed, initialEtaMinutes, countdownMinutes,
    arrivalDueAtMs, applyReroute, failReroute: (): void => setHasRerouteFailed(true),
    clearRerouteFailure: (): void => setHasRerouteFailed(false), advanceProgress
  };
}
