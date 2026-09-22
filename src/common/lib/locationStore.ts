import * as Location from "expo-location";
import type { LatLng } from "../types/types";
import { bearingDeg, haversineMeters as metersBetween } from "../utils/geo";
import { resolveSpeedMps } from "./motion";
import { CurrentOriginError, getCurrentOrigin } from "./location";
import { OriginFailureCode } from "../enums/location";

const FRESH_FIX_MAX_AGE_MS: number = 30_000;
const LAST_KNOWN_MAX_AGE_MS: number = 600_000;
const MIN_COURSE_MOVE_M: number = 4;

interface ReportedFix {
  speedMps?: number;
  headingDeg?: number;
  accuracyM?: number;
}

export interface UserLocationFix {
  /** OS 가 안 주는 기기가 있어 없을 수 있다. */
  accuracyM: number | undefined;
  speedMps: number;
  /** 멈춰 있거나 알 수 없으면 없음. */
  courseDeg: number | undefined;
}

export interface UserLocationListener {
  onFix: (fix: LatLng, meta: UserLocationFix) => void;
  onError: (error: Error) => void;
}

let lastFix: LatLng | undefined;
let lastFixAtMs: number = 0;
let lastSpeedMps: number = 0;
let lastAccuracyM: number | undefined;
let lastCourseDeg: number | undefined;
const listeners = new Set<UserLocationListener>();
let watchSubscription: Location.LocationSubscription | undefined;
let watchStarting: boolean = false;
let seedStarted: boolean = false;

export function getLastKnownUserLocation(): LatLng | undefined {
  return lastFix;
}

export async function getCurrentUserLocation(): Promise<LatLng> {
  if (lastFix && Date.now() - lastFixAtMs <= FRESH_FIX_MAX_AGE_MS) {
    return lastFix;
  }
  const origin: LatLng = await getCurrentOrigin();
  publishFix(origin);
  return origin;
}

export function warmUpUserLocation(): void {
  void requestPermission()
    .then(seedFix)
    .catch(() => {});
}

export async function refreshUserLocation(): Promise<void> {
  try {
    await requestPermission();
    const position: Location.LocationObject = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.High,
    });
    publishFix({ lat: position.coords.latitude, lng: position.coords.longitude });
  } catch {
    return;
  }
}

export function subscribeUserLocation(listener: UserLocationListener): () => void {
  listeners.add(listener);
  if (lastFix) {
    listener.onFix(lastFix, {
      speedMps: lastSpeedMps, courseDeg: lastCourseDeg, accuracyM: lastAccuracyM
    });
  }
  void ensureWatch();
  return () => {
    listeners.delete(listener);
    stopWatchIfIdle();
  };
}

function resolveCourseDeg(fix: LatLng, reported: number | undefined): number | undefined {
  if (reported !== undefined && reported >= 0) {
    return reported;
  }
  if (!lastFix || metersBetween(lastFix, fix) < MIN_COURSE_MOVE_M) {
    return lastCourseDeg;
  }
  return bearingDeg(lastFix, fix);
}

function publishFix(fix: LatLng, reported: ReportedFix = {}): void {
  const nowMs: number = Date.now();
  lastSpeedMps = resolveSpeedMps({
    reportedMps: reported.speedMps, previous: lastFix, current: fix,
    elapsedS: (nowMs - lastFixAtMs) / 1000
  });
  lastCourseDeg = resolveCourseDeg(fix, reported.headingDeg);
  lastAccuracyM = reported.accuracyM;
  lastFix = fix;
  lastFixAtMs = nowMs;
  const meta: UserLocationFix = {
    speedMps: lastSpeedMps, courseDeg: lastCourseDeg, accuracyM: lastAccuracyM
  };
  for (const listener of listeners) {
    listener.onFix(fix, meta);
  }
}

async function requestPermission(): Promise<void> {
  const permission: Location.LocationPermissionResponse =
    await Location.requestForegroundPermissionsAsync();
  if (permission.status !== Location.PermissionStatus.GRANTED) {
    throw new CurrentOriginError(
      OriginFailureCode.PERMISSION_DENIED,
      "위치 권한이 거부되었어요. 설정에서 위치 권한을 허용하거나, 출발지를 직접 선택해 주세요.",
    );
  }
}

function seedFix(): void {
  if (seedStarted) {
    return;
  }
  seedStarted = true;
  void Location.getLastKnownPositionAsync({ maxAge: LAST_KNOWN_MAX_AGE_MS })
    .then((position) => {
      if (position && !lastFix) {
        publishFix({ lat: position.coords.latitude, lng: position.coords.longitude });
      }
    })
    .catch(() => {});
  void Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Low })
    .then((position) => {
      publishFix({ lat: position.coords.latitude, lng: position.coords.longitude });
    })
    .catch(() => {});
}

async function ensureWatch(): Promise<void> {
  if (watchSubscription || watchStarting) {
    return;
  }
  watchStarting = true;
  try {
    await requestPermission();
    seedFix();
    const subscription: Location.LocationSubscription = await Location.watchPositionAsync(
      { accuracy: Location.Accuracy.Balanced, timeInterval: 3000, distanceInterval: 5 },
      (position) =>
        publishFix(
          { lat: position.coords.latitude, lng: position.coords.longitude },
          {
            speedMps: position.coords.speed ?? undefined,
            headingDeg: position.coords.heading ?? undefined,
            accuracyM: position.coords.accuracy ?? undefined
          },
        ),
    );
    if (listeners.size === 0) {
      subscription.remove();
      return;
    }
    watchSubscription = subscription;
  } catch (error) {
    const failure: Error =
      error instanceof Error ? error : new Error("현재 위치를 확인하지 못했어요.");
    for (const listener of listeners) {
      listener.onError(failure);
    }
  } finally {
    watchStarting = false;
  }
}

function stopWatchIfIdle(): void {
  if (listeners.size > 0) {
    return;
  }
  if (watchSubscription) {
    watchSubscription.remove();
    watchSubscription = undefined;
  }
}
