import { saveShareRoute, ShareTimeOverError, ShareBlockedError } from "../api/share";
import type { CreateShareResponse, ShareRoute, ShareTimer } from "../types/share";

export const SHARE_ROUTE_RETRY_MILLISECONDS: number = 5000;

export interface ShareRouteSending {
  stop: () => void;
}

function shouldStopRetry(error: unknown): boolean {
  return error instanceof ShareTimeOverError || error instanceof ShareBlockedError;
}

export function sendShareRoute(share: CreateShareResponse, route: ShareRoute): ShareRouteSending {
  let isStopped: boolean = false;
  let retryTimer: ShareTimer = { isSet: false };

  const sendRoute = async (): Promise<void> => {
    try {
      await saveShareRoute(share.token, share.ownerSecret, route);
    } catch (error) {
      if (isStopped || shouldStopRetry(error)) {
        return;
      }
      const id: ReturnType<typeof setTimeout> = setTimeout(() => void sendRoute(), SHARE_ROUTE_RETRY_MILLISECONDS);
      retryTimer = { isSet: true, id };
    }
  };

  const stop = (): void => {
    isStopped = true;
    if (retryTimer.isSet) {
      clearTimeout(retryTimer.id);
      retryTimer = { isSet: false };
    }
  };

  void sendRoute();

  return { stop };
}
