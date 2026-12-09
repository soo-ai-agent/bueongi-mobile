import type { LastLocation, LocationHandler, LocationInformation } from "../types/location";
import type { LatLng } from "../types/types";
import { makeListeners, type Listeners } from "./listeners";
import { pickSpeed } from "./motion";

const MAXIMUM_AGE_MILLISECONDS: number = 600_000;
const MILLISECONDS_PER_SECOND: number = 1_000;
const UNKNOWN: LastLocation = { isKnown: false };

export const UNKNOWN_RANGE: number = 0;
const NO_INFORMATION: LocationInformation = { rangeMeters: UNKNOWN_RANGE, speed: 0 };

let lastLocation: LastLocation = UNKNOWN;
let lastTime: number = 0;
let lastInformation: LocationInformation = NO_INFORMATION;
let isGuess: boolean = false;
let isWatching: boolean = false;
let stoppedTime: number = 0;

export const listeners: Listeners<LocationHandler> = makeListeners<LocationHandler>();

export function getLastLocation(): LastLocation {
  if (!lastLocation.isKnown) {
    return UNKNOWN;
  }

  const confirmedTime: number = Math.max(lastTime, stoppedTime);
  const ageMilliseconds: number = Date.now() - confirmedTime;
  const isTooOld: boolean = !isWatching && ageMilliseconds > MAXIMUM_AGE_MILLISECONDS;
  if (isTooOld) {
    return UNKNOWN;
  }
  return lastLocation;
}

export function getRecentLocation(maximumAgeMilliseconds: number): LastLocation {
  if (!lastLocation.isKnown) {
    return UNKNOWN;
  }

  const ageMilliseconds: number = Date.now() - lastTime;
  if (ageMilliseconds > maximumAgeMilliseconds) {
    return UNKNOWN;
  }
  return lastLocation;
}

export function saveLocation(
  location: LatLng, reported: LocationInformation = NO_INFORMATION, now: number = Date.now()
): void {
  const passedSeconds: number = (now - lastTime) / MILLISECONDS_PER_SECOND;
  const speed: number = pickSpeed({
    reportedMetersPerSecond: reported.speed,
    previous: lastLocation,
    current: location,
    passedSeconds,
  });

  lastInformation = { speed, rangeMeters: reported.rangeMeters };

  lastLocation = { isKnown: true, position: location };
  lastTime = now;
  isGuess = false;

  listeners.callEach((listener: LocationHandler): void => listener.onLocation(location, lastInformation));
}

export function setGuess(location: LatLng, timeMilliseconds: number): void {
  if (!lastLocation.isKnown) {
    saveLocation(location, NO_INFORMATION, timeMilliseconds);
    isGuess = true;
  }
}

export function saveIfGuess(location: LatLng, timeMilliseconds: number): void {
  if (!lastLocation.isKnown || isGuess) {
    saveLocation(location, NO_INFORMATION, timeMilliseconds);
  }
}

export function sendLastLocation(handler: LocationHandler): void {
  const last: LastLocation = getLastLocation();
  if (last.isKnown) {
    handler.onLocation(last.position, lastInformation);
  }
}

export function setWatching(isOn: boolean): void {
  isWatching = isOn;
  if (!isOn) {
    stoppedTime = Date.now();
  }
}
