import { useMemo } from "react";
import type { LatLng, NativeDestination, RouteMarker, RouteOption } from "../../common/types/types";
import type { MapMarker } from "../../common/types/map";
import { pathLengthMeters, remainingPath } from "../lib/pathGeometry";
import { buildNavigationMarkers, pickSafetySpotMarkers } from "../lib/navigationMarkers";
import {
  computeRouteRemaining, guideToNextStep, remainingDisplayOf, remainingDistanceText, remainingMinutes,
  stepIndexAtProgress, stepPathIndexes, sumSteps
} from "../services/routeProgress";
import type { RouteRemaining, StepGuide } from "../services/routeProgress";
import type { RemainingDisplay } from "../types/navigation";

interface RouteProgressParams {
  routeOption: RouteOption;
  routeOrigin: LatLng;
  destination: NativeDestination;
  livePosition: LatLng;
  pathProgressIndex: number;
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
  guide: StepGuide;
}

export function useRouteProgress(params: RouteProgressParams): RouteProgress {
  const {
    routeOption, routeOrigin, destination, livePosition, pathProgressIndex, countdownMinutes
  }: RouteProgressParams = params;
  const { steps, path: routePath }: RouteOption = routeOption;

  const stepIndexesOnPath: number[] = useMemo<number[]>(
    (): number[] => stepPathIndexes(routePath, steps),
    [routePath, steps],
  );
  const currentStepIndex: number = stepIndexAtProgress(stepIndexesOnPath, pathProgressIndex);

  const displayPath: LatLng[] = useMemo<LatLng[]>(
    (): LatLng[] => remainingPath(routePath, livePosition, pathProgressIndex).points,
    [routePath, livePosition, pathProgressIndex],
  );
  const stepRemaining: RouteRemaining = useMemo<RouteRemaining>(
    (): RouteRemaining => sumSteps(steps.slice(currentStepIndex)),
    [steps, currentStepIndex],
  );
  const routeTotal: RouteRemaining = useMemo<RouteRemaining>((): RouteRemaining => sumSteps(steps), [steps]);
  const remaining: RouteRemaining = computeRouteRemaining(pathLengthMeters(displayPath), stepRemaining, routeTotal);

  const safetySpotMarkers: RouteMarker[] = useMemo<RouteMarker[]>(
    (): RouteMarker[] => pickSafetySpotMarkers(routeOption.markers),
    [routeOption.markers],
  );
  const mapMarkers: MapMarker[] = useMemo<MapMarker[]>(
    (): MapMarker[] => buildNavigationMarkers(routeOrigin, destination, livePosition, safetySpotMarkers),
    [routeOrigin, destination, livePosition, safetySpotMarkers],
  );

  const minutesLeft: number = remainingMinutes(remaining.timeSeconds, countdownMinutes);
  const distanceText: string = remainingDistanceText(remaining.distanceMeters, routeOption.dist);

  return {
    safetySpotMarkers, mapMarkers, displayPath, routeTotal, remaining, minutesLeft,
    remainingDisplay: remainingDisplayOf(minutesLeft, distanceText),
    guide: guideToNextStep(steps, currentStepIndex, livePosition),
  };
}
