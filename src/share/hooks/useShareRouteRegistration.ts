import { useEffect } from "react";
import { ShareLinkStatus } from "../enums/share";
import { registerShareRouteUntilSaved, type ShareRouteRegistration } from "../services/shareRouteRegistration";
import type { ShareLinkState, ShareRoute } from "../types/share";

export function useShareRouteRegistration(link: ShareLinkState, route: ShareRoute): void {
  useEffect(() => {
    if (link.status !== ShareLinkStatus.ACTIVE) {
      return;
    }
    const registration: ShareRouteRegistration = registerShareRouteUntilSaved(link.share, route);
    return () => {
      registration.stop();
    };
  }, [link, route]);
}
