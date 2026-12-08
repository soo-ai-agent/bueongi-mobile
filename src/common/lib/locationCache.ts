import type { LastLocation, LocationHandler, LocationInfo } from "../types/location";
import type { LatLng } from "../types/types";
import { makeListeners, type Listeners } from "./listeners";
import { pickSpeed } from "./motion";

const MAX_AGE_MS: number = 600_000;
const MS_PER_SECOND: number = 1_000;
const UNKNOWN: LastLocation = { isKnown: false };

export const UNKNOWN_ACCURACY: number = 0;
export const NO_INFO: LocationInfo = { accuracy: UNKNOWN_ACCURACY, speed: 0 };

let lastLocation: LastLocation = UNKNOWN;
let lastTime: number = 0;
let lastInfo: LocationInfo = NO_INFO;
let isTemporary: boolean = false;
let isWatching: boolean = false;
let stoppedTime: number = 0;

export const listeners: Listeners<LocationHandler> = makeListeners<LocationHandler>();

export function getLastLocation(): LastLocation {
  if (!lastLocation.isKnown) {
    return UNKNOWN;
  }

  const confirmedTime: number = Math.max(lastTime, stoppedTime);
  const ageMs: number = Date.now() - confirmedTime;
  const isStale: boolean = !isWatching && ageMs > MAX_AGE_MS;
  if (isStale) {
    return UNKNOWN;
  }
  return lastLocation;
}

export function getRecentLocation(maxAgeMs: number): LastLocation {
  if (!lastLocation.isKnown) {
    return UNKNOWN;
  }

  const ageMs: number = Date.now() - lastTime;
  if (ageMs > maxAgeMs) {
    return UNKNOWN;
  }
  return lastLocation;
}

export function updateLocation(
  location: LatLng, reported: LocationInfo = NO_INFO, now: number = Date.now()
): void {
  const elapsedSeconds: number = (now - lastTime) / MS_PER_SECOND;
  const speed: number = pickSpeed({
    reportedMetersPerSecond: reported.speed,
    previous: lastLocation,
    current: location,
    elapsedSeconds,
  });

  lastInfo = { speed, accuracy: reported.accuracy };

  lastLocation = { isKnown: true, position: location };
  lastTime = now;
  isTemporary = false;

  listeners.callEach((listener: LocationHandler): void => listener.onFix(location, lastInfo));
}

export function setTemporary(location: LatLng, timestamp: number): void {
  if (!lastLocation.isKnown) {
    updateLocation(location, NO_INFO, timestamp);
    isTemporary = true;
  }
}

export function replaceTemporary(location: LatLng, timestamp: number): void {
  if (!lastLocation.isKnown || isTemporary) {
    updateLocation(location, NO_INFO, timestamp);
  }
}

export function sendLastLocation(handler: LocationHandler): void {
  const cached: LastLocation = getLastLocation();
  if (cached.isKnown) {
    handler.onFix(cached.position, lastInfo);
  }
}

export function setWatching(isOn: boolean): void {
  isWatching = isOn;
  if (!isOn) {
    stoppedTime = Date.now();
  }
}
