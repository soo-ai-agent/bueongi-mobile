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

const FRESH_AGE_MS: number = 30_000;
const WARM_UP_MAX_AGE_MS: number = 600_000;

let lastLocation: LatLng | undefined;
let lastLocationTime = 0;
let lastLocationInfo: LocationInfo = { accuracy: 0, speed: 0 };

const listeners = new Set<LocationHandler>();

let watch: Location.LocationSubscription | undefined;
let isStarting: boolean = false;
let isWarmedUp: boolean = false;

export function getLastLocation(): LatLng | undefined {
  return lastLocation;
}

/** 30초 이내 측정값을 보장한다 — 캐시가 그보다 묵었으면 새로 측정한다. */
export async function getFreshLocation(): Promise<LatLng> {
  if (lastLocation && Date.now() - lastLocationTime <= FRESH_AGE_MS) {
    return lastLocation;
  }

  const location: LatLng = await getCurrentOrigin();
  applyLocationFix(location);

  return location;
}

export async function hasLocationPermission(): Promise<boolean> {
  const permission: Location.LocationPermissionResponse | null =
    await Location.getForegroundPermissionsAsync().catch(() => null);
  return permission?.status === Location.PermissionStatus.GRANTED;
}

export function warmUpLocation(): void {
  void hasLocationPermission().then((isGranted) => {
    if (isGranted) {
      loadInitialLocation();
    }
  });
}

/** 고정밀로 한 번 측정해 캐시를 갱신한다. 실패는 조용히 넘긴다. */
export async function measureAndCacheLocation(): Promise<void> {
  try {
    await requestPermission();

    const position: Location.LocationObject = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.High,
    });

    applyLocationFix({ lat: position.coords.latitude, lng: position.coords.longitude });
  } catch {}
}

/** 구독을 등록하고 즉시 마지막 fix 를 되틀어 준다. 반환값은 해지 함수. */
export function watchLocation(handler: LocationHandler): () => void {
  listeners.add(handler);
  if (lastLocation) {
    handler.onFix(lastLocation, lastLocationInfo);
  }

  void startWatch();

  return () => {
    listeners.delete(handler);
    stopWatchIfIdle();
  };
}

/** 새 fix 를 캐시에 반영하고 속도를 파생한 뒤 구독자 전부에게 알린다. */
function applyLocationFix(
  location: LatLng,
  reported: { speed: number; accuracy: number } = { speed: 0, accuracy: 0 },
): void {
  const now = Date.now();

  lastLocationInfo = {
    speed: pickSpeedMetersPerSecond({
      reportedMetersPerSecond: reported.speed,
      previous: lastLocation,
      current: location,
      elapsedSeconds: (now - lastLocationTime) / 1000,
    }),
    accuracy: reported.accuracy,
  };

  lastLocation = location;
  lastLocationTime = now;

  for (const listener of listeners) {
    listener.onFix(location, lastLocationInfo);
  }
}

async function requestPermission(): Promise<void> {
  const permission: Location.LocationPermissionResponse =
    await Location.requestForegroundPermissionsAsync();

  if (permission.status !== Location.PermissionStatus.GRANTED) {
    throw new CurrentOriginError(
      OriginFailureCode.PERMISSION_DENIED,
      LocationResultMessages.PERMISSION_DENIED,
    );
  }
}

/** 마지막 알려진 위치와 저정밀 1회 측정으로 캐시를 채운다. 앱 수명 동안 한 번만 돈다. */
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
    .catch(() => {});

  void Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Low })
    .then((position) => {
      applyLocationFix({ lat: position.coords.latitude, lng: position.coords.longitude });
    })
    .catch(() => {});
}

async function startWatch(): Promise<void> {
  if (watch || isStarting) {
    return;
  }
  isStarting = true;

  try {
    await requestPermission();
    loadInitialLocation();

    const subscription: Location.LocationSubscription = await Location.watchPositionAsync(
      { accuracy: Location.Accuracy.Balanced, timeInterval: 3000, distanceInterval: 5 },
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
    const failure: Error =
      error instanceof Error ? error : new Error("현재 위치를 확인하지 못했어요.");

    for (const listener of listeners) {
      listener.onError(failure);
    }
  } finally {
    isStarting = false;
  }
}

/** 구독자가 하나도 없으면 GPS 구독을 중단한다 — startWatch 의 짝. */
function stopWatchIfIdle(): void {
  if (listeners.size === 0 && watch) {
    watch.remove();
    watch = undefined;
  }
}
