import type { LatLng } from "../../common/types/types";
import {
  SHARE_LOCATION_INTERVAL_MILLISECONDS, ShareTimeOverError, ShareBlockedError, sendShareLocation
} from "../api/share";
import type { ShareRemaining, ShareTimer } from "../types/share";

export interface ShareLocationLoopOptions {
  getLocation: () => LatLng;
  ownerSecret: string;
  getRemaining: () => ShareRemaining;
  onTimeOver: () => void;
  onBlocked: () => void;
  onError: () => void;
}

export interface ShareLocationLoopHandle {
  stop: () => void;
}

export function startShareLocationLoop(token: string, options: ShareLocationLoopOptions): ShareLocationLoopHandle {
  let isStopped: boolean = false;
  let isSending: boolean = false;
  let timer: ShareTimer = { isSet: false };

  const stop = (): void => {
    if (isStopped) {
      return;
    }
    isStopped = true;
    if (timer.isSet) {
      clearInterval(timer.id);
      timer = { isSet: false };
    }
  };

  const send = async (): Promise<void> => {
    try {
      const location: LatLng = options.getLocation();
      const remaining: ShareRemaining = options.getRemaining();
      await sendShareLocation(token, location, options.ownerSecret, remaining);
    } catch (error) {
      if (isStopped) {
        return;
      }
      if (error instanceof ShareTimeOverError) {
        options.onTimeOver();
        stop();
        return;
      }
      if (error instanceof ShareBlockedError) {
        options.onBlocked();
        stop();
        return;
      }
      options.onError();
    }
  };

  const sendOnce = async (): Promise<void> => {
    if (isStopped || isSending) {
      return;
    }

    isSending = true;
    try {
      await send();
    } finally {
      isSending = false;
    }
  };

  void sendOnce();
  const id: ReturnType<typeof setInterval> = setInterval(() => {
    void sendOnce();
  }, SHARE_LOCATION_INTERVAL_MILLISECONDS);
  timer = { isSet: true, id };

  return { stop };
}
