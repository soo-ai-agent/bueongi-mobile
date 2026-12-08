import type { LatLng } from "../types/types";
import { pickSpeedMetersPerSecond } from "./motion";

export interface LocationInfo {
  accuracy: number;
  speed: number;
}

export interface LocationHandler {
  onFix: (location: LatLng, info: LocationInfo) => void;
  onError: (error: Error) => void;
}

export type LastLocation = { isKnown: true; position: LatLng } | { isKnown: false };

const LAST_LOCATION_MAX_AGE_MS: number = 600_000;
const MS_PER_SECOND: number = 1_000;
const NO_LAST_LOCATION: LastLocation = { isKnown: false };

export const UNKNOWN_ACCURACY: number = 0;
export const UNREPORTED_INFO: LocationInfo = { accuracy: UNKNOWN_ACCURACY, speed: 0 };

let lastLocation: LatLng | undefined;
let lastLocationTime: number = 0;
let lastLocationInfo: LocationInfo = UNREPORTED_INFO;
let isHoldingOnlyLastKnown: boolean = false;
let isWatching: boolean = false;
let watchStoppedTime: number = 0;

const listeners: Set<LocationHandler> = new Set<LocationHandler>();

export function getLastLocation(): LastLocation {
  const lastConfirmedTime: number = Math.max(lastLocationTime, watchStoppedTime);
  const isStale: boolean = !isWatching && Date.now() - lastConfirmedTime > LAST_LOCATION_MAX_AGE_MS;
  if (isStale || !lastLocation) {
    return NO_LAST_LOCATION;
  }
  return { isKnown: true, position: lastLocation };
}

export function getLocationWithin(maxAgeMs: number): LastLocation {
  if (lastLocation && Date.now() - lastLocationTime <= maxAgeMs) {
    return { isKnown: true, position: lastLocation };
  }
  return NO_LAST_LOCATION;
}

export function applyLocationFix(
  location: LatLng, reported: LocationInfo = UNREPORTED_INFO, now: number = Date.now()
): void {
  lastLocationInfo = {
    speed: pickSpeedMetersPerSecond({
      reportedMetersPerSecond: reported.speed,
      previous: lastLocation,
      current: location,
      elapsedSeconds: (now - lastLocationTime) / MS_PER_SECOND,
    }),
    accuracy: reported.accuracy,
  };

  lastLocation = location;
  lastLocationTime = now;
  isHoldingOnlyLastKnown = false;

  for (const listener of listeners) {
    listener.onFix(location, lastLocationInfo);
  }
}

export function holdLastKnownLocation(location: LatLng, timestamp: number): void {
  if (!lastLocation) {
    applyLocationFix(location, UNREPORTED_INFO, timestamp);
    isHoldingOnlyLastKnown = true;
  }
}

export function replaceLastKnownLocation(location: LatLng, timestamp: number): void {
  if (!lastLocation || isHoldingOnlyLastKnown) {
    applyLocationFix(location, UNREPORTED_INFO, timestamp);
  }
}

export function addLocationListener(handler: LocationHandler): void {
  listeners.add(handler);
  const cached: LastLocation = getLastLocation();
  if (cached.isKnown) {
    handler.onFix(cached.position, lastLocationInfo);
  }
}

export function removeLocationListener(handler: LocationHandler): void {
  listeners.delete(handler);
}

export function hasLocationListeners(): boolean {
  return listeners.size > 0;
}

export function notifyLocationError(error: Error): void {
  for (const listener of listeners) {
    listener.onError(error);
  }
}

export function markWatchStarted(): void {
  isWatching = true;
}

export function markWatchStopped(): void {
  isWatching = false;
  watchStoppedTime = Date.now();
}
