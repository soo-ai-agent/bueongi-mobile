import { useEffect, useMemo, useRef, useState } from "react";
import type { LatLng, NativeDestination, RouteOption } from "../../common/types/types";
import { pathLengthMeters, remainingPath } from "../../common/utils/geo";
import { buildNavigationMarkers, pickSafetySpotMarkers } from "../lib/navigationMarkers";
import {
  computeRouteRemaining, guideToNextStep, parseEtaMinutes, remainingDistanceText, remainingMinutes, sumSteps
} from "../lib/routeProgress";
import { useNavigationGps } from "./useNavigationGps";
import { useOffRouteReroute } from "./useOffRouteReroute";

const DEFAULT_ETA_MINUTES = 24;
const COUNTDOWN_INTERVAL_MS = 60_000;

export function useRouteProgress(initialRoute: RouteOption, origin: LatLng, destination: NativeDestination) {
  const [routeOption, setRouteOption] = useState(initialRoute);
  const [routeOrigin, setRouteOrigin] = useState(origin);
  const [initialEtaMinutes] = useState(() => parseEtaMinutes(initialRoute.time, DEFAULT_ETA_MINUTES));
  const [countdownMinutes, setCountdownMinutes] = useState(initialEtaMinutes);
  const [hasRerouteFailed, setHasRerouteFailed] = useState(false);
  const pathProgressIndexRef = useRef(0);
  const { steps, path: routePath } = routeOption;
  const hasSteps = steps.length > 0;

  const rerouteIfOffRoute = useOffRouteReroute({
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
  const { livePosition, currentStepIndex, resetStepIndex } = useNavigationGps({
    initialPosition: origin,
    steps,
    onGeoFix: rerouteIfOffRoute,
  });

  useEffect(() => {
    if (hasSteps) {
      return;
    }
    const timer = setInterval(() => {
      setCountdownMinutes((previous) => Math.max(0, previous - 1));
    }, COUNTDOWN_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [hasSteps]);

  const displayPath = useMemo(() => {
    const remaining = remainingPath(routePath, livePosition, pathProgressIndexRef.current);
    pathProgressIndexRef.current = remaining.segmentIndex;
    return remaining.points;
  }, [routePath, livePosition]);
  const stepRemaining = useMemo(() => sumSteps(steps.slice(currentStepIndex)), [steps, currentStepIndex]);
  const routeTotal = useMemo(() => sumSteps(steps), [steps]);
  const remaining = computeRouteRemaining(pathLengthMeters(displayPath), stepRemaining, routeTotal);

  const safetySpotMarkers = useMemo(() => pickSafetySpotMarkers(routeOption.markers), [routeOption.markers]);
  const mapMarkers = useMemo(
    () => buildNavigationMarkers(routeOrigin, destination, livePosition, safetySpotMarkers),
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
