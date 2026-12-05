import { useEffect, useMemo, useRef, useState } from "react";
import type { RefObject } from "react";
import type { LatLng, NativeDestination, RouteMarker, RouteOption } from "../../common/types/types";
import type { MapMarker } from "../../common/types/map";
import { pathLengthMeters, remainingPath } from "../../common/utils/geo";
import type { RemainingPath } from "../../common/utils/geo";
import { buildNavigationMarkers, pickSafetySpotMarkers } from "../lib/navigationMarkers";
import {
  computeRouteRemaining, guideToNextStep, parseEtaMinutes, remainingDistanceText, remainingMinutes, sumSteps
} from "../services/routeProgress";
import type { RouteRemaining, StepGuide } from "../services/routeProgress";
import { useNavigationGps } from "./useNavigationGps";
import type { NavigationGps } from "./useNavigationGps";
import { useOffRouteReroute } from "./useOffRouteReroute";
import type { OffRouteReroute } from "./useOffRouteReroute";

const DEFAULT_ETA_MINUTES: number = 24;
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
  minutesLeft: number;
  distanceText: string;
  guide: StepGuide;
}

export function useRouteProgress(
  initialRoute: RouteOption,
  origin: LatLng,
  destination: NativeDestination,
): RouteProgress {
  const [routeOption, setRouteOption] = useState<RouteOption>(initialRoute);
  const [routeOrigin, setRouteOrigin] = useState<LatLng>(origin);
  const [initialEtaMinutes] = useState<number>(() => parseEtaMinutes(initialRoute.time, DEFAULT_ETA_MINUTES));
  const [countdownMinutes, setCountdownMinutes] = useState<number>(initialEtaMinutes);
  const [hasRerouteFailed, setHasRerouteFailed] = useState<boolean>(false);
  const pathProgressIndexRef: RefObject<number> = useRef<number>(0);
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
      pathProgressIndexRef.current = 0;
      resetStepIndex();
      setCountdownMinutes((previous) => parseEtaMinutes(next.time, previous));
    },
    onRerouteFailed: () => {
      setHasRerouteFailed(true);
    },
  });
  const { livePosition, currentStepIndex, resetStepIndex }: NavigationGps = useNavigationGps({
    initialPosition: origin,
    steps,
    onGeoFix: rerouteIfOffRoute,
  });

  useEffect(() => {
    if (hasSteps) {
      return;
    }
    const timer: ReturnType<typeof setInterval> = setInterval(() => {
      setCountdownMinutes((previous) => Math.max(0, previous - 1));
    }, COUNTDOWN_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [hasSteps]);

  const displayPath: LatLng[] = useMemo<LatLng[]>((): LatLng[] => {
    const remaining: RemainingPath = remainingPath(routePath, livePosition, pathProgressIndexRef.current);
    pathProgressIndexRef.current = remaining.segmentIndex;
    return remaining.points;
  }, [routePath, livePosition]);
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

  return {
    routeOption, safetySpotMarkers, mapMarkers, hasRerouteFailed, livePosition, displayPath, routeTotal, remaining,
    initialEtaMinutes,
    minutesLeft: remainingMinutes(remaining.timeSeconds, countdownMinutes),
    distanceText: remainingDistanceText(remaining.distanceMeters, routeOption.dist),
    guide: guideToNextStep(steps, currentStepIndex, livePosition),
  };
}
