import type { LatLng } from "../../common/types/types";
import { SHARE_LOCATION_INTERVAL_MS, ShareExpiredError, updateShareLocation } from "../api/share";
import type { ShareRemaining } from "../types/share";

export type LocationProvider = () => Promise<LatLng | undefined> | LatLng | undefined;

export interface ShareLocationLoopOptions {
  getLocation: LocationProvider;
  ownerSecret: string;
  getRemaining: () => ShareRemaining;
  onExpired: () => void;
  onError: () => void;
}

export interface ShareLocationLoopHandle {
  stop: () => void;
}
export function startShareLocationLoop(
  token: string,
  options: ShareLocationLoopOptions,
): ShareLocationLoopHandle {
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
      options.onError();
    }
  };

  void tick();
  timer = setInterval(() => {
    void tick();
  }, SHARE_LOCATION_INTERVAL_MS);

  return { stop };
}
