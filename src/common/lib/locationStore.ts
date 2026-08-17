import * as Location from "expo-location";
import type { LatLng } from "../types/types";
import { CurrentOriginError, getCurrentOrigin } from "./location";
import { OriginFailureCode } from "../enums/location";

/**
 * 사용자 위치 싱글톤 저장소 — 화면마다 따로 측위하지 않고 앱 전체가 watch 하나와
 * 마지막 fix 캐시를 공유한다. 구독자가 생기면 watch 를 켜고 모두 떠나면 끈다.
 * 새 화면은 캐시로 즉시 그리고, 이어지는 fix 로 따라간다.
 */

const FRESH_FIX_MAX_AGE_MS: number = 30_000;

export interface UserLocationListener {
  onFix: (fix: LatLng) => void;
  onError: (error: Error) => void;
}

// 앱 시작 후 첫 fix 전에는 캐시가 없다.
let lastFix: LatLng | undefined;
let lastFixAtMs: number = 0;
const listeners = new Set<UserLocationListener>();
// watch 미가동 상태가 기본이라 없음이 정상값이다.
let watchSubscription: Location.LocationSubscription | undefined;
let watchStarting: boolean = false;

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

/** 위치 스트림 구독 — 캐시가 있으면 즉시 1회 전달한다. 반환 함수로 해지한다. */
export function subscribeUserLocation(listener: UserLocationListener): () => void {
  listeners.add(listener);
  if (lastFix) {
    listener.onFix(lastFix);
  }
  void ensureWatch();
  return () => {
    listeners.delete(listener);
    stopWatchIfIdle();
  };
}

function publishFix(fix: LatLng): void {
  lastFix = fix;
  lastFixAtMs = Date.now();
  for (const listener of listeners) {
    listener.onFix(fix);
  }
}

async function ensureWatch(): Promise<void> {
  if (watchSubscription || watchStarting) {
    return;
  }
  watchStarting = true;
  try {
    const permission: Location.LocationPermissionResponse =
      await Location.requestForegroundPermissionsAsync();
    if (permission.status !== Location.PermissionStatus.GRANTED) {
      throw new CurrentOriginError(
        OriginFailureCode.PERMISSION_DENIED,
        "위치 권한이 거부되었어요. 설정에서 위치 권한을 허용하거나, 출발지를 직접 선택해 주세요.",
      );
    }
    // 첫 fix 지연의 3단 완화 — ① OS 가 이미 아는 마지막 위치(즉시, 2분 이내만) ② 원샷 측위
    // ③ watch. 낡은 값은 새 fix 가 오는 즉시 덮인다. 실패는 무시(무응답은 화면 워치독이 알린다).
    void Location.getLastKnownPositionAsync({ maxAge: 120_000 })
      .then((position) => {
        if (position && !lastFix) {
          publishFix({ lat: position.coords.latitude, lng: position.coords.longitude });
        }
      })
      .catch(() => {});
    void Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced })
      .then((position) => {
        publishFix({ lat: position.coords.latitude, lng: position.coords.longitude });
      })
      .catch(() => {});
    const subscription: Location.LocationSubscription = await Location.watchPositionAsync(
      { accuracy: Location.Accuracy.Balanced, timeInterval: 3000, distanceInterval: 5 },
      (position) => publishFix({ lat: position.coords.latitude, lng: position.coords.longitude }),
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
