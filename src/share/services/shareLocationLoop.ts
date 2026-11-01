import type { LatLng } from "../../common/types/types";
import { SHARE_LOCATION_INTERVAL_MS, ShareExpiredError, updateShareLocation } from "../api/share";
import type { ShareRemaining } from "../types/share";

type LocationProvider = () => LatLng;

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
  let isStopped: boolean = false;
  let timer: NodeJS.Timeout | undefined;

  const stop = () => {
    if (isStopped) {
      return;
    }
    isStopped = true;
    if (timer !== undefined) {
      clearInterval(timer);
      timer = undefined;
    }
  };

  const tick = async () => {
    if (isStopped) {
      return;
    }
    let location: LatLng;
    try {
      location = options.getLocation();
    } catch {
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
      if (isStopped) {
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
