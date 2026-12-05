import type { LatLng } from "../../common/types/types";
import { SHARE_LOCATION_INTERVAL_MS, ShareExpiredError, updateShareLocation } from "../api/share";
import type { ShareRemaining } from "../types/share";

export interface ShareLocationLoopOptions {
  getLocation: () => LatLng;
  ownerSecret: string;
  getRemaining: () => ShareRemaining;
  onExpired: () => void;
  onError: () => void;
}

export interface ShareLocationLoopHandle {
  stop: () => void;
}
export function startShareLocationLoop(token: string, options: ShareLocationLoopOptions): ShareLocationLoopHandle {
  let isStopped: boolean = false;
  let timer: ReturnType<typeof setInterval> | undefined;

  const stop = (): void => {
    if (isStopped) {
      return;
    }
    isStopped = true;
    if (timer !== undefined) {
      clearInterval(timer);
      timer = undefined;
    }
  };

  const tick = async (): Promise<void> => {
    if (isStopped) {
      return;
    }
    try {
      await updateShareLocation(token, options.getLocation(), options.ownerSecret, options.getRemaining());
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
