import { useMemo } from "react";
import type { LatLng, NativeDestination, NavigationStep, RouteMarker, RouteOption } from "../../common/types/types";
import type { MapMarker } from "../../common/types/map";
import { getPathLengthMeters, getRemainingPath, getWalkedMeters } from "../lib/pathGeometry";
import { makeNavigationMarkers, pickSafetySpotMarkers } from "../lib/navigationMarkers";
import {
  getRouteRemaining, countPassedSafetySpots, getRemainingDisplay, getRemainingDistanceText, getRemainingMinutes,
  findStepIndex, getStepPathIndexes, sumSteps
} from "../services/routeProgress";
import type { RouteRemaining } from "../services/routeProgress";
import type { RemainingDisplay } from "../types/navigation";

interface RouteProgressParameters {
  routeOption: RouteOption;
  routeOrigin: LatLng;
  destination: NativeDestination;
  livePosition: LatLng;
  pathProgressIndex: number;
  walkedBeforeMeters: number;
  countdownMinutes: number;
}

export interface RouteProgress {
  safetySpotMarkers: RouteMarker[];
  mapMarkers: MapMarker[];
  displayPath: LatLng[];
  routeTotal: RouteRemaining;
  remaining: RouteRemaining;
  minutesLeft: number;
  remainingDisplay: RemainingDisplay;
  walkedMeters: number;
  passedSafetySpotCount: number;
}

/**
 * 현재 위치로 남은 경로, 남은 거리와 시간, 지도 마커를 계산합니다.
 *
 * @param parameters 경로, 현재 위치와 진행 위치
 * @returns 남은 경로와 거리, 걸은 거리, 지나온 안전 지점 수
 */
export function useRouteProgress(parameters: RouteProgressParameters): RouteProgress {
  const {
    routeOption, routeOrigin, destination, livePosition, pathProgressIndex, walkedBeforeMeters, countdownMinutes
  }: RouteProgressParameters = parameters;
  const { steps, path: routePath }: RouteOption = routeOption;

  const stepIndexesOnPath: number[] = useMemo<number[]>(
    (): number[] => getStepPathIndexes(routePath, steps),
    [routePath, steps],
  );
  const currentStepIndex: number = findStepIndex(stepIndexesOnPath, pathProgressIndex);

  const displayPath: LatLng[] = useMemo<LatLng[]>(
    (): LatLng[] => getRemainingPath(routePath, livePosition, pathProgressIndex).points,
    [routePath, livePosition, pathProgressIndex],
  );
  const stepRemaining: RouteRemaining = useMemo<RouteRemaining>(
    (): RouteRemaining => {
      const restSteps: NavigationStep[] = steps.slice(currentStepIndex);
      return sumSteps(restSteps);
    },
    [steps, currentStepIndex],
  );
  const routeTotal: RouteRemaining = useMemo<RouteRemaining>((): RouteRemaining => sumSteps(steps), [steps]);
  const pathMeters: number = getPathLengthMeters(displayPath);
  const remaining: RouteRemaining = getRouteRemaining(pathMeters, stepRemaining, routeTotal);

  const safetySpotMarkers: RouteMarker[] = useMemo<RouteMarker[]>(
    (): RouteMarker[] => pickSafetySpotMarkers(routeOption.markers),
    [routeOption.markers],
  );
  const mapMarkers: MapMarker[] = useMemo<MapMarker[]>(
    (): MapMarker[] => makeNavigationMarkers(routeOrigin, destination, livePosition, safetySpotMarkers),
    [routeOrigin, destination, livePosition, safetySpotMarkers],
  );

  const passedSafetySpotCount: number = useMemo<number>(
    (): number => countPassedSafetySpots(routePath, safetySpotMarkers, pathProgressIndex),
    [routePath, safetySpotMarkers, pathProgressIndex],
  );

  const minutesLeft: number = getRemainingMinutes(remaining.timeSeconds, countdownMinutes);
  const distanceText: string = getRemainingDistanceText(remaining.distanceMeters, routeOption.distance);

  const remainingDisplay: RemainingDisplay = getRemainingDisplay(minutesLeft, distanceText, destination.name);

  const walkedOnRoute: number = getWalkedMeters(routePath, livePosition, pathProgressIndex);
  const walkedMeters: number = walkedBeforeMeters + walkedOnRoute;

  return {
    safetySpotMarkers,
    mapMarkers,
    displayPath,
    routeTotal,
    remaining,
    minutesLeft,
    remainingDisplay,
    walkedMeters,
    passedSafetySpotCount,
  };
}
