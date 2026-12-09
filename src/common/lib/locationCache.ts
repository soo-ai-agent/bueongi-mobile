import type { LastLocation, LocationHandler, LocationInfo } from "../types/location";
import type { LatLng } from "../types/types";
import { makeListeners, type Listeners } from "./listeners";
import { pickSpeed } from "./motion";

const MAX_AGE_MS: number = 600_000;
const MS_PER_SECOND: number = 1_000;
const UNKNOWN: LastLocation = { isKnown: false };

export const UNKNOWN_RANGE: number = 0;
const NO_INFO: LocationInfo = { rangeMeters: UNKNOWN_RANGE, speed: 0 };

let lastLocation: LastLocation = UNKNOWN;
let lastTime: number = 0;
let lastInfo: LocationInfo = NO_INFO;
let isGuess: boolean = false;
let isWatching: boolean = false;
let stoppedTime: number = 0;

export const listeners: Listeners<LocationHandler> = makeListeners<LocationHandler>();

export function getLastLocation(): LastLocation {
  if (!lastLocation.isKnown) {
    return UNKNOWN;
  }

  const confirmedTime: number = Math.max(lastTime, stoppedTime);
  const ageMs: number = Date.now() - confirmedTime;
  const isTooOld: boolean = !isWatching && ageMs > MAX_AGE_MS;
  if (isTooOld) {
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

export function saveLocation(
  location: LatLng, reported: LocationInfo = NO_INFO, now: number = Date.now()
): void {
  const passedSeconds: number = (now - lastTime) / MS_PER_SECOND;
  const speed: number = pickSpeed({
    reportedMetersPerSecond: reported.speed,
    previous: lastLocation,
    current: location,
    passedSeconds,
  });

  lastInfo = { speed, rangeMeters: reported.rangeMeters };

  lastLocation = { isKnown: true, position: location };
  lastTime = now;
  isGuess = false;

  listeners.callEach((listener: LocationHandler): void => listener.onLocation(location, lastInfo));
}

export function setGuess(location: LatLng, timeMs: number): void {
  if (!lastLocation.isKnown) {
    saveLocation(location, NO_INFO, timeMs);
    isGuess = true;
  }
}

export function saveIfGuess(location: LatLng, timeMs: number): void {
  if (!lastLocation.isKnown || isGuess) {
    saveLocation(location, NO_INFO, timeMs);
  }
}

export function sendLastLocation(handler: LocationHandler): void {
  const last: LastLocation = getLastLocation();
  if (last.isKnown) {
    handler.onLocation(last.position, lastInfo);
  }
}

export function setWatching(isOn: boolean): void {
  isWatching = isOn;
  if (!isOn) {
    stoppedTime = Date.now();
  }
}
