import { saveShareRoute, ShareExpiredError, ShareRejectedError } from "../api/share";
import type { CreateShareResponse, ShareRoute, ShareTimer } from "../types/share";

export const SHARE_ROUTE_RETRY_MS: number = 5000;

export interface ShareRouteRegistration {
  stop: () => void;
}

function isRetryPointless(error: unknown): boolean {
  return error instanceof ShareExpiredError || error instanceof ShareRejectedError;
}

export function registerShareRoute(share: CreateShareResponse, route: ShareRoute): ShareRouteRegistration {
  let isStopped: boolean = false;
  let retryTimer: ShareTimer = { isSet: false };

  const register = async (): Promise<void> => {
    try {
      await saveShareRoute(share.token, share.ownerSecret, route);
    } catch (error) {
      if (isStopped || isRetryPointless(error)) {
        return;
      }
      const id: ReturnType<typeof setTimeout> = setTimeout(() => void register(), SHARE_ROUTE_RETRY_MS);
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

  void register();

  return { stop };
}
