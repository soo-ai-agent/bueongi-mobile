import { saveShareRoute, ShareExpiredError, ShareRejectedError } from "../api/share";
import type { CreateShareResponse, ShareRoute } from "../types/share";

export const SHARE_ROUTE_RETRY_MS: number = 5000;

export interface ShareRouteRegistration {
  stop: () => void;
}

function isRetryPointless(error: unknown): boolean {
  return error instanceof ShareExpiredError || error instanceof ShareRejectedError;
}

export function registerShareRouteUntilSaved(share: CreateShareResponse, route: ShareRoute): ShareRouteRegistration {
  let isStopped: boolean = false;
  let retryTimer: ReturnType<typeof setTimeout> | undefined;

  const register = async (): Promise<void> => {
    try {
      await saveShareRoute(share.token, share.ownerSecret, route);
    } catch (error) {
      if (isStopped || isRetryPointless(error)) {
        return;
      }
      retryTimer = setTimeout(() => void register(), SHARE_ROUTE_RETRY_MS);
    }
  };

  const stop = (): void => {
    isStopped = true;
    if (retryTimer !== undefined) {
      clearTimeout(retryTimer);
      retryTimer = undefined;
    }
  };

  void register();

  return { stop };
}
