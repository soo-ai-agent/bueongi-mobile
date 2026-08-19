import * as Location from "expo-location";
import type { LatLng } from "../types/types";
import { bearingDeg, haversineMeters as metersBetween } from "../utils/geo";
import { resolveSpeedMps } from "./motion";
import { CurrentOriginError, getCurrentOrigin } from "./location";
import { OriginFailureCode } from "../enums/location";

/**
 * 사용자 위치 싱글톤 저장소 — 화면마다 따로 측위하지 않고 앱 전체가 watch 하나와
 * 마지막 fix 캐시를 공유한다. 구독자가 생기면 watch 를 켜고 모두 떠나면 끈다.
 * 새 화면은 캐시로 즉시 그리고, 이어지는 fix 로 따라간다.
 */

const FRESH_FIX_MAX_AGE_MS: number = 30_000;
/** OS 가 이미 아는 마지막 위치를 즉시 쓰는 상한 — 지도 중심용이라 조금 낡아도 되고, 곧 새 fix 로 덮인다. */
const LAST_KNOWN_MAX_AGE_MS: number = 600_000;
/** 이만큼은 움직여야 두 지점으로 방향을 낼 수 있다 — GPS 흔들림으로 방향이 빙빙 돌지 않게. */
const MIN_COURSE_MOVE_M: number = 4;

interface ReportedFix {
  speedMps?: number;
  headingDeg?: number;
  accuracyM?: number;
}

export interface UserLocationFix {
  /** OS 가 보고한 수평 오차 반경(m). 안 주는 기기·씨앗 fix 가 있어 없을 수 있다. */
  accuracyM: number | undefined;
  /** OS 가 속도를 안 주면 직전 fix 와의 거리·시간으로 계산한 값. */
  speedMps: number;
  /** 진행 방위(도, 북=0). 멈춰 있거나 알 수 없으면 없음 — 화면은 방향 표시를 생략한다. */
  courseDeg: number | undefined;
}

export interface UserLocationListener {
  onFix: (fix: LatLng, meta: UserLocationFix) => void;
  onError: (error: Error) => void;
}

// 앱 시작 후 첫 fix 전에는 캐시가 없다.
let lastFix: LatLng | undefined;
let lastFixAtMs: number = 0;
let lastSpeedMps: number = 0;
// OS 가 오차를 안 주는 fix 가 있어 없음이 정상값이다.
let lastAccuracyM: number | undefined;
// 멈춰 있으면 방향을 모르는 게 정상이다.
let lastCourseDeg: number | undefined;
const listeners = new Set<UserLocationListener>();
// watch 미가동 상태가 기본이라 없음이 정상값이다.
let watchSubscription: Location.LocationSubscription | undefined;
let watchStarting: boolean = false;
let seedStarted: boolean = false;

export function getLastKnownUserLocation(): LatLng | undefined {
  return lastFix;
}

/** 원샷 현재 위치 — 캐시가 신선하면 측위 없이 즉시 반환하고, 아니면 측위 후 캐시한다. */
export async function getCurrentUserLocation(): Promise<LatLng> {
  if (lastFix && Date.now() - lastFixAtMs <= FRESH_FIX_MAX_AGE_MS) {
    return lastFix;
  }
  const origin: LatLng = await getCurrentOrigin();
  publishFix(origin);
  return origin;
}

/**
 * 앱 시작 직후 위치를 미리 데운다 — 스플래시가 떠 있는 동안 권한 확인과 첫 측위를 끝내 두면,
 * 홈이 뜨는 순간 지도가 이미 사용자 위치에 있다(예전에는 홈이 뜬 뒤에야 측위를 시작했다).
 * 실패는 여기서 삼킨다 — 화면이 구독할 때 다시 시도하고 그때 사용자에게 알린다.
 */
export function warmUpUserLocation(): void {
  void requestPermission()
    .then(seedFix)
    .catch(() => {});
}

/**
 * 지금 당장 정밀 위치를 한 번 잡아 구독자 모두에게 알린다 — 길안내 시작처럼 화면이 낡은 위치에서
 * 출발하면 안 되는 순간에 쓴다(씨앗 fix 는 저정밀이라 수백 m 어긋날 수 있다).
 * 실패는 삼킨다 — 구독 경로의 오류 알림과 화면 워치독이 이미 사용자에게 알린다.
 */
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

/** 위치 스트림 구독 — 캐시가 있으면 즉시 1회 전달한다. 반환 함수로 해지한다. */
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

/** 방위는 OS 값(course over ground)을 쓰되, 없으면 직전 fix→현재 fix 의 진행 방향으로 낸다. */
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

/**
 * 첫 fix 를 앞당기는 2단 씨앗 — ① OS 가 이미 아는 마지막 위치(즉시) ② 저정밀 원샷(수 초 이내).
 * 정밀한 값은 뒤이어 watch 가 덮는다. 앱 수명 동안 한 번만 돈다.
 */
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
  // 저정밀(Low)은 기지국·와이파이로 답해 GPS 조준보다 훨씬 빨리 온다 — 지도 중심에는 충분하다.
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
    // 기동 대기 중 구독자가 전부 떠났으면 바로 끈다.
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
