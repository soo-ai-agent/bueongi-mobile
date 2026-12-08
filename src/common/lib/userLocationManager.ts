import * as Location from "expo-location";
import type { LatLng } from "../types/types";

import { LocationPermissionCheck } from "../enums/location";
import { LocationResultMessages } from "../enums/messages";
import { assertLocationPermission, checkLocationPermission, getCurrentOrigin } from "./location";
import { pickSpeedMetersPerSecond } from "./motion";

export interface LocationInfo {
  accuracy: number;
  speed: number;
}

export interface LocationHandler {
  onFix: (location: LatLng, info: LocationInfo) => void;
  onError: (error: Error) => void;
}

const FRESH_AGE_MS: number = 30_000;
const WARM_UP_MAX_AGE_MS: number = 600_000;
const LAST_LOCATION_MAX_AGE_MS: number = 600_000;
const WATCH_INTERVAL_MS: number = 3_000;
const WATCH_DISTANCE_METERS: number = 5;
const MS_PER_SECOND: number = 1_000;
const UNKNOWN_ACCURACY: number = 0;

let lastLocation: LatLng | undefined;
let lastLocationTime: number = 0;
let watchStoppedTime: number = 0;
let lastLocationInfo: LocationInfo = { accuracy: UNKNOWN_ACCURACY, speed: 0 };

const listeners: Set<LocationHandler> = new Set<LocationHandler>();

let watch: Location.LocationSubscription | undefined;
let isStarting: boolean = false;
let isWarmedUp: boolean = false;
let isHoldingOnlyLastKnown: boolean = false;

function keepLastLocation(): void {}

export type LastLocation = { isKnown: true; position: LatLng } | { isKnown: false };

const NO_LAST_LOCATION: LastLocation = { isKnown: false };

export function getLastLocation(): LastLocation {
  const lastConfirmedTime: number = Math.max(lastLocationTime, watchStoppedTime);
  const isStale: boolean = !watch && Date.now() - lastConfirmedTime > LAST_LOCATION_MAX_AGE_MS;
  if (isStale || !lastLocation) {
    return NO_LAST_LOCATION;
  }
  return { isKnown: true, position: lastLocation };
}

export async function getFreshLocation(): Promise<LatLng> {
  if (lastLocation && Date.now() - lastLocationTime <= FRESH_AGE_MS) {
    return lastLocation;
  }

  const location: LatLng = await getCurrentOrigin();
  applyLocationFix(location);

  return location;
}

export async function hasLocationPermission(): Promise<boolean> {
  return (await checkLocationPermission()) === LocationPermissionCheck.GRANTED;
}

export function warmUpLocation(): void {
  void hasLocationPermission().then((isGranted: boolean) => {
    if (isGranted) {
      loadInitialLocation();
    }
  });
}

export async function measureAndCacheLocation(): Promise<void> {
  try {
    await assertLocationPermission();

    const position: Location.LocationObject = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.High,
    });

    applyLocationFix({ lat: position.coords.latitude, lng: position.coords.longitude });
  } catch {
    return;
  }
}

export function watchLocation(handler: LocationHandler): () => void {
  listeners.add(handler);
  const cached: LastLocation = getLastLocation();
  if (cached.isKnown) {
    handler.onFix(cached.position, lastLocationInfo);
  }

  void startWatch();

  return function unwatchLocation() {
    listeners.delete(handler);
    stopWatchIfIdle();
  };
}

export function retryWatchLocation(): void {
  if (listeners.size > 0) {
    void startWatch();
  }
}

const UNREPORTED_INFO: LocationInfo = { accuracy: UNKNOWN_ACCURACY, speed: 0 };

function applyLocationFix(location: LatLng, reported: LocationInfo = UNREPORTED_INFO, now: number = Date.now()): void {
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

function toLatLng(position: Location.LocationObject): LatLng {
  return { lat: position.coords.latitude, lng: position.coords.longitude };
}

function loadInitialLocation(): void {
  if (isWarmedUp) {
    return;
  }
  isWarmedUp = true;

  void Location.getLastKnownPositionAsync({ maxAge: WARM_UP_MAX_AGE_MS })
    .then((position: Location.LocationObject | null) => {
      if (position && !lastLocation) {
        applyLocationFix(toLatLng(position), UNREPORTED_INFO, position.timestamp);
        isHoldingOnlyLastKnown = true;
      }
    })
    .catch(keepLastLocation);

  void Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Low })
    .then((position: Location.LocationObject) => {
      if (!lastLocation || isHoldingOnlyLastKnown) {
        applyLocationFix(toLatLng(position), UNREPORTED_INFO, position.timestamp);
      }
    })
    .catch(keepLastLocation);
}

async function startWatch(): Promise<void> {
  if (watch || isStarting) {
    return;
  }
  isStarting = true;

  try {
    await assertLocationPermission();
    loadInitialLocation();

    const subscription: Location.LocationSubscription = await Location.watchPositionAsync(
      {
        accuracy: Location.Accuracy.Balanced,
        timeInterval: WATCH_INTERVAL_MS,
        distanceInterval: WATCH_DISTANCE_METERS,
      },
      (position: Location.LocationObject) => {
        applyLocationFix(
          { lat: position.coords.latitude, lng: position.coords.longitude },
          {
            speed: position.coords.speed ?? 0,
            accuracy: position.coords.accuracy ?? UNKNOWN_ACCURACY,
          },
        );
      },
    );

    if (listeners.size === 0) {
      subscription.remove();
      return;
    }

    watch = subscription;
  } catch (error) {
    const failure: Error = error instanceof Error ? error : new Error(LocationResultMessages.LOCATION_UNAVAILABLE);

    for (const listener of listeners) {
      listener.onError(failure);
    }
  } finally {
    isStarting = false;
  }
}

function stopWatchIfIdle(): void {
  if (listeners.size === 0 && watch) {
    watch.remove();
    watch = undefined;
    watchStoppedTime = Date.now();
  }
}
