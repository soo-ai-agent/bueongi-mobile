import type { LatLng } from "../../common/types/types";
import {
  SHARE_LOCATION_INTERVAL_MS, ShareExpiredError, updateShareLocation, type ShareRemaining
} from "../api/share";

/**
 * 위치 전송 루프 — 5초마다 현재 위치·잔여값을 서버로 보낸다(업무 오케스트레이션).
 * 엔드포인트 1:1 요청 함수(api/share)와 달리 재시도·만료·중단 정책을 소유하므로 services 에 둔다.
 */
export type LocationProvider = () => Promise<LatLng | undefined> | LatLng | undefined;

export interface ShareLocationLoopOptions {
  getLocation: LocationProvider;
  ownerSecret: string;
  getRemaining: () => ShareRemaining;
  /** 미지정이면 기본 전송 주기(SHARE_LOCATION_INTERVAL_MS). */
  intervalMs?: number;
  onExpired: () => void;
  onError: (error: Error) => void;
}

export interface ShareLocationLoopHandle {
  stop: () => void;
  isRunning: () => boolean;
}
export function startShareLocationLoop(
  token: string,
  options: ShareLocationLoopOptions,
): ShareLocationLoopHandle {
  const intervalMs: number = options.intervalMs ?? SHARE_LOCATION_INTERVAL_MS;
  let stopped: boolean = false;
  // 기동 전·stop() 후에는 타이머가 없다.
  let timer: ReturnType<typeof setInterval> | undefined;

  const stop = () => {
    if (stopped) {
      return;
    }
    stopped = true;
    if (timer !== undefined) {
      clearInterval(timer);
      timer = undefined;
    }
  };

  const tick = async () => {
    if (stopped) {
      return;
    }
    // 위치 미획득이면 이번 틱은 전송하지 않는다.
    let location: LatLng | undefined;
    try {
      location = await options.getLocation();
    } catch {
      return;
    }
    if (!location) {
      return;
    }
    // getRemaining 이 던지면 잔여 정보 없이 전송한다.
    let remaining: ShareRemaining | undefined;
    try {
      remaining = options.getRemaining();
    } catch {
      remaining = undefined;
    }
    try {
      await updateShareLocation(token, location, options.ownerSecret, remaining);
    } catch (error) {
      if (stopped) {
        return;
      }
      if (error instanceof ShareExpiredError) {
        options.onExpired();
        stop();
        return;
      }
      options.onError(error instanceof Error ? error : new Error("위치 공유에 실패했습니다"));
    }
  };

  void tick();
  timer = setInterval(() => {
    void tick();
  }, intervalMs);

  return { stop, isRunning: () => !stopped };
}
