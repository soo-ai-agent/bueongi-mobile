import * as Location from "expo-location";
import type { LatLng } from "../types/types";

import { OriginFailureCode } from "../enums/location";
import { LocationResultMessages } from "../enums/messages";
import { CurrentOriginError, getCurrentOrigin } from "./location";
import { pickSpeedMetersPerSecond } from "./motion";

export interface LocationInfo {
  /** 정확도를 모르면 0을 사용합니다. */
  accuracy: number;
  speed: number;
}

export interface LocationHandler {
  onFix: (location: LatLng, info: LocationInfo) => void;
  onError: (error: Error) => void;
}

const FRESH_AGE_MS = 30_000;
const WARM_UP_MAX_AGE_MS = 600_000;
const WATCH_INTERVAL_MS = 3_000;
const WATCH_DISTANCE_METERS = 5;
const MS_PER_SECOND = 1_000;

let lastLocation: LatLng | undefined;
let lastLocationTime = 0;
let lastLocationInfo: LocationInfo = { accuracy: 0, speed: 0 };

const listeners = new Set<LocationHandler>();

let watch: Location.LocationSubscription | undefined;
let isStarting = false;
let isWarmedUp = false;

function keepLastLocation() {}

export function getLastLocation(): LatLng | undefined {
  return lastLocation;
}

export async function getFreshLocation(): Promise<LatLng> {
  if (lastLocation && Date.now() - lastLocationTime <= FRESH_AGE_MS) {
    return lastLocation;
  }

  const location = await getCurrentOrigin();
  applyLocationFix(location);

  return location;
}

export async function hasLocationPermission(): Promise<boolean> {
  const permission = await Location.getForegroundPermissionsAsync().catch(() => undefined);
  return permission?.status === Location.PermissionStatus.GRANTED;
}

export function warmUpLocation(): void {
  void hasLocationPermission().then((isGranted) => {
    if (isGranted) {
      loadInitialLocation();
    }
  });
}

export async function measureAndCacheLocation(): Promise<void> {
  try {
    await assertPermission();

    const position = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.High,
    });

    applyLocationFix({ lat: position.coords.latitude, lng: position.coords.longitude });
  } catch {
    return;
  }
}

export function watchLocation(handler: LocationHandler): () => void {
  listeners.add(handler);
  if (lastLocation) {
    handler.onFix(lastLocation, lastLocationInfo);
  }

  void startWatch();

  return function unwatchLocation() {
    listeners.delete(handler);
    stopWatchIfIdle();
  };
}

function applyLocationFix(location: LatLng, reported: LocationInfo = { accuracy: 0, speed: 0 }): void {
  const now = Date.now();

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

  for (const listener of listeners) {
    listener.onFix(location, lastLocationInfo);
  }
}

async function assertPermission(): Promise<void> {
  if (!(await hasLocationPermission())) {
    throw new CurrentOriginError(
      OriginFailureCode.PERMISSION_DENIED,
      LocationResultMessages.PERMISSION_DENIED,
    );
  }
}

function loadInitialLocation(): void {
  if (isWarmedUp) {
    return;
  }
  isWarmedUp = true;

  void Location.getLastKnownPositionAsync({ maxAge: WARM_UP_MAX_AGE_MS })
    .then((position) => {
      if (position && !lastLocation) {
        applyLocationFix({ lat: position.coords.latitude, lng: position.coords.longitude });
      }
    })
    .catch(keepLastLocation);

  void Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Low })
    .then((position) => {
      applyLocationFix({ lat: position.coords.latitude, lng: position.coords.longitude });
    })
    .catch(keepLastLocation);
}

async function startWatch(): Promise<void> {
  if (watch || isStarting) {
    return;
  }
  isStarting = true;

  try {
    await assertPermission();
    loadInitialLocation();

    const subscription = await Location.watchPositionAsync(
      {
        accuracy: Location.Accuracy.Balanced,
        timeInterval: WATCH_INTERVAL_MS,
        distanceInterval: WATCH_DISTANCE_METERS,
      },
      (position) => {
        applyLocationFix(
          { lat: position.coords.latitude, lng: position.coords.longitude },
          {
            speed: position.coords.speed ?? 0,
            accuracy: position.coords.accuracy ?? 0,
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
    const failure = error instanceof Error ? error : new Error("현재 위치를 확인하지 못했어요.");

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
  }
}
