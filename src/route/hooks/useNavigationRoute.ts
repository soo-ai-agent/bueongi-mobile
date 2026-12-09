import { useEffect, useState } from "react";
import type { LatLng, RouteOption } from "../../common/types/types";
import { getRemainingPath, getWalkedMeters } from "../lib/pathGeometry";
import { getRouteMinutes } from "../services/routeProgress";

const COUNTDOWN_INTERVAL_MILLISECONDS: number = 60_000;

export interface NavigationRoute {
  routeOption: RouteOption;
  routeOrigin: LatLng;
  pathProgressIndex: number;
  walkedBeforeMeters: number;
  hasRerouteFailed: boolean;
  firstRouteMinutes: number;
  countdownMinutes: number;
  startedAtMilliseconds: number;
  isRerouting: boolean;
  moveToNewRoute: (next: RouteOption, current: LatLng) => void;
  startReroute: () => void;
  stopReroute: () => void;
  failReroute: () => void;
  clearRerouteFailure: () => void;
  moveProgress: (current: LatLng) => void;
}

/**
 * 안내 중인 경로와 재탐색 상태, 진행 위치를 갖고 있습니다.
 *
 * @param initialRoute 처음 고른 경로
 * @param origin 출발 위치
 * @returns 경로 상태와 재탐색, 진행 갱신 함수
 */
export function useNavigationRoute(initialRoute: RouteOption, origin: LatLng): NavigationRoute {
  const [routeOption, setRouteOption] = useState<RouteOption>(initialRoute);
  const [routeOrigin, setRouteOrigin] = useState<LatLng>(origin);
  const [firstRouteMinutes] = useState<number>(() => getRouteMinutes(initialRoute));
  const [countdownMinutes, setCountdownMinutes] = useState<number>(firstRouteMinutes);
  const [startedAtMilliseconds] = useState<number>(() => Date.now());
  const [isRerouting, setIsRerouting] = useState<boolean>(false);
  const [hasRerouteFailed, setHasRerouteFailed] = useState<boolean>(false);
  const [pathProgressIndex, setPathProgressIndex] = useState<number>(0);
  const [walkedBeforeMeters, setWalkedBeforeMeters] = useState<number>(0);
  const routePath: LatLng[] = routeOption.path;
  const hasSteps: boolean = routeOption.steps.length > 0;

  useEffect(() => {
    if (hasSteps) {
      return;
    }
    const timer: ReturnType<typeof setInterval> = setInterval(() => {
      setCountdownMinutes((previous: number) => Math.max(0, previous - 1));
    }, COUNTDOWN_INTERVAL_MILLISECONDS);
    return () => clearInterval(timer);
  }, [hasSteps]);

  const moveToNewRoute = (next: RouteOption, current: LatLng): void => {
    setHasRerouteFailed(false);
    setIsRerouting(false);

    const walkedOnRoute: number = getWalkedMeters(routePath, current, pathProgressIndex);
    setWalkedBeforeMeters((previous: number): number => previous + walkedOnRoute);

    setRouteOption(next);
    setRouteOrigin(current);
    setPathProgressIndex(0);

    const routeMinutes: number = getRouteMinutes(next);
    setCountdownMinutes(routeMinutes);
  };

  const moveProgress = (current: LatLng): void => {
    setPathProgressIndex((previous: number) => getRemainingPath(routePath, current, previous).lineIndex);
  };

  const startReroute = (): void => {
    setIsRerouting(true);
  };

  const stopReroute = (): void => {
    setIsRerouting(false);
  };

  const failReroute = (): void => {
    setIsRerouting(false);
    setHasRerouteFailed(true);
  };

  const clearRerouteFailure = (): void => {
    setIsRerouting(false);
    setHasRerouteFailed(false);
  };

  return {
    routeOption,
    routeOrigin,
    pathProgressIndex,
    walkedBeforeMeters,
    hasRerouteFailed,
    firstRouteMinutes,
    countdownMinutes,
    startedAtMilliseconds,
    isRerouting,
    moveToNewRoute,
    startReroute,
    stopReroute,
    failReroute,
    clearRerouteFailure,
    moveProgress,
  };
}
