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

const MAX_AGE_MS: number = 600_000;
const MS_PER_SECOND: number = 1_000;
const UNKNOWN: LastLocation = { isKnown: false };

export const UNKNOWN_ACCURACY: number = 0;
export const NO_INFO: LocationInfo = { accuracy: UNKNOWN_ACCURACY, speed: 0 };

let lastLocation: LatLng | undefined;
let lastTime: number = 0;
let lastInfo: LocationInfo = NO_INFO;
let isTemporary: boolean = false;
let isWatching: boolean = false;
let stoppedTime: number = 0;

const listeners: Set<LocationHandler> = new Set<LocationHandler>();

export function getLastLocation(): LastLocation {
  const confirmedTime: number = Math.max(lastTime, stoppedTime);
  const isStale: boolean = !isWatching && Date.now() - confirmedTime > MAX_AGE_MS;
  if (isStale || !lastLocation) {
    return UNKNOWN;
  }
  return { isKnown: true, position: lastLocation };
}

export function getRecentLocation(maxAgeMs: number): LastLocation {
  if (lastLocation && Date.now() - lastTime <= maxAgeMs) {
    return { isKnown: true, position: lastLocation };
  }
  return UNKNOWN;
}

export function updateLocation(
  location: LatLng, reported: LocationInfo = NO_INFO, now: number = Date.now()
): void {
  lastInfo = {
    speed: pickSpeedMetersPerSecond({
      reportedMetersPerSecond: reported.speed,
      previous: lastLocation,
      current: location,
      elapsedSeconds: (now - lastTime) / MS_PER_SECOND,
    }),
    accuracy: reported.accuracy,
  };

  lastLocation = location;
  lastTime = now;
  isTemporary = false;

  for (const listener of listeners) {
    listener.onFix(location, lastInfo);
  }
}

export function setTemporaryLocation(location: LatLng, timestamp: number): void {
  if (!lastLocation) {
    updateLocation(location, NO_INFO, timestamp);
    isTemporary = true;
  }
}

export function replaceTemporaryLocation(location: LatLng, timestamp: number): void {
  if (!lastLocation || isTemporary) {
    updateLocation(location, NO_INFO, timestamp);
  }
}

export function addListener(handler: LocationHandler): void {
  listeners.add(handler);
  const cached: LastLocation = getLastLocation();
  if (cached.isKnown) {
    handler.onFix(cached.position, lastInfo);
  }
}

export function removeListener(handler: LocationHandler): void {
  listeners.delete(handler);
}

export function hasListeners(): boolean {
  return listeners.size > 0;
}

export function notifyError(error: Error): void {
  for (const listener of listeners) {
    listener.onError(error);
  }
}

export function setWatching(isOn: boolean): void {
  isWatching = isOn;
  if (!isOn) {
    stoppedTime = Date.now();
  }
}
