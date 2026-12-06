import { useEffect, useMemo, useState } from "react";
import type { LatLng, NativeDestination, RouteMarker, RouteOption } from "../../common/types/types";
import type { MapMarker } from "../../common/types/map";
import { pathLengthMeters, remainingPath } from "../lib/pathGeometry";
import { buildNavigationMarkers, pickSafetySpotMarkers } from "../lib/navigationMarkers";
import {
  computeRouteRemaining, guideToNextStep, remainingDisplayOf, remainingDistanceText, remainingMinutes,
  routeEtaMinutes, stepIndexAtProgress, stepPathIndexes, sumSteps, walkingMinutesOf
} from "../services/routeProgress";
import type { RouteRemaining, StepGuide } from "../services/routeProgress";
import { expectedArrivalAt } from "../services/lateArrival";
import type { RemainingDisplay } from "../types/navigation";
import { useNavigationGps } from "./useNavigationGps";
import type { NavigationGps } from "./useNavigationGps";
import { useOffRouteReroute } from "./useOffRouteReroute";
import type { OffRouteReroute } from "./useOffRouteReroute";

const COUNTDOWN_INTERVAL_MS: number = 60_000;

export interface RouteProgress {
  routeOption: RouteOption;
  safetySpotMarkers: RouteMarker[];
  mapMarkers: MapMarker[];
  hasRerouteFailed: boolean;
  livePosition: LatLng;
  displayPath: LatLng[];
  routeTotal: RouteRemaining;
  remaining: RouteRemaining;
  initialEtaMinutes: number;
  arrivalDueAt: number;
  minutesLeft: number;
  remainingDisplay: RemainingDisplay;
  guide: StepGuide;
}

export function useRouteProgress(
  initialRoute: RouteOption,
  origin: LatLng,
  destination: NativeDestination,
): RouteProgress {
  const [routeOption, setRouteOption] = useState<RouteOption>(initialRoute);
  const [routeOrigin, setRouteOrigin] = useState<LatLng>(origin);
  const [initialEtaMinutes] = useState<number>(
    () => routeEtaMinutes(initialRoute, walkingMinutesOf(pathLengthMeters(initialRoute.path))),
  );
  const [countdownMinutes, setCountdownMinutes] = useState<number>(initialEtaMinutes);
  const [arrivalDueAt, setArrivalDueAt] = useState<number>(() => expectedArrivalAt(Date.now(), initialEtaMinutes));
  const [hasRerouteFailed, setHasRerouteFailed] = useState<boolean>(false);
  const [pathProgressIndex, setPathProgressIndex] = useState<number>(0);
  const { steps, path: routePath }: RouteOption = routeOption;
  const hasSteps: boolean = steps.length > 0;

  const rerouteIfOffRoute: OffRouteReroute = useOffRouteReroute({
    destination,
    routePath,
    currentType: routeOption.type,
    onRerouted: (next, current) => {
      setHasRerouteFailed(false);
      setRouteOption(next);
      setRouteOrigin(current);
      setPathProgressIndex(0);
      const nextEtaMinutes: number = routeEtaMinutes(next, countdownMinutes);
      setCountdownMinutes(nextEtaMinutes);
      setArrivalDueAt(expectedArrivalAt(Date.now(), nextEtaMinutes));
    },
    onRerouteFailed: () => {
      setHasRerouteFailed(true);
    },
    onBackOnRoute: () => {
      setHasRerouteFailed(false);
    },
  });
  const { livePosition }: NavigationGps = useNavigationGps({
    initialPosition: origin,
    onGeoFix: (current, info) => {
      rerouteIfOffRoute(current, info, pathProgressIndex);
      setPathProgressIndex((previous) => remainingPath(routePath, current, previous).segmentIndex);
    },
  });
  const stepIndexesOnPath: number[] = useMemo<number[]>(
    (): number[] => stepPathIndexes(routePath, steps),
    [routePath, steps],
  );
  const currentStepIndex: number = stepIndexAtProgress(stepIndexesOnPath, pathProgressIndex);

  useEffect(() => {
    if (hasSteps) {
      return;
    }
    const timer: ReturnType<typeof setInterval> = setInterval(() => {
      setCountdownMinutes((previous) => Math.max(0, previous - 1));
    }, COUNTDOWN_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [hasSteps]);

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
    routeOption, safetySpotMarkers, mapMarkers, hasRerouteFailed, livePosition, displayPath, routeTotal, remaining,
    initialEtaMinutes,
    arrivalDueAt,
    minutesLeft,
    remainingDisplay: remainingDisplayOf(minutesLeft, distanceText),
    guide: guideToNextStep(steps, currentStepIndex, livePosition),
  };
}
