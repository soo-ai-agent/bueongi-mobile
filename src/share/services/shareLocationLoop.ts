import type { LatLng } from "../../common/types/types";
import {
  SHARE_LOCATION_INTERVAL_MS, ShareExpiredError, updateShareLocation, type ShareRemaining
} from "../api/share";

export type LocationProvider = () => Promise<LatLng | undefined> | LatLng | undefined;

export interface ShareLocationLoopOptions {
  getLocation: LocationProvider;
  ownerSecret: string;
  getRemaining: () => ShareRemaining;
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
    let location: LatLng | undefined;
    try {
      location = await options.getLocation();
    } catch {
      return;
    }
    if (!location) {
      return;
    }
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
