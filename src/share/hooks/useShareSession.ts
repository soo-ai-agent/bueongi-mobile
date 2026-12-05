import { useCallback, useEffect, useRef } from "react";
import type { RefObject } from "react";
import type { LatLng } from "../../common/types/types";
import { clearActiveShare } from "../api/shareStorage";
import { ShareLinkStatus, ShareStatus } from "../enums/share";
import { judgeShareStatus, shareUrlOf } from "../lib/shareStatus";
import { endShareOrLeaveItToServerExpiry } from "../services/shareEnd";
import { registerShareRouteUntilSaved, type ShareRouteRegistration } from "../services/shareRouteRegistration";
import type { ShareLinkState, ShareRemaining, ShareRoute } from "../types/share";
import { useShareLink, type ShareLink } from "./useShareLink";
import { useShareLocationSending } from "./useShareLocationSending";
import { useGuardianWatching } from "./useGuardianWatching";
import { useBackgroundSharing, type BackgroundSharing } from "./useBackgroundSharing";

export interface ShareSession {
  shareUrl: string;
  shareStatus: ShareStatus;
  isGuardianWatching: boolean;
  confirmBackgroundSharing: () => Promise<void>;
  endShareSession: () => void;
}

export function useShareSession(
  livePosition: LatLng,
  remaining: ShareRemaining,
  etaMinutes: number,
  route: ShareRoute,
): ShareSession {
  const { link, renewAfterExpiry, stopAfterRejection }: ShareLink = useShareLink(etaMinutes);
  const isSendingDelayed: boolean = useShareLocationSending(
    link, livePosition, remaining,
    (dead) => void renewAfterExpiry(dead), stopAfterRejection,
  );
  const isGuardianWatching: boolean = useGuardianWatching(link);
  const { confirmBackgroundSharing }: BackgroundSharing = useBackgroundSharing(link.status === ShareLinkStatus.ACTIVE);

  useEffect(() => {
    if (link.status !== ShareLinkStatus.ACTIVE) {
      return;
    }
    const registration: ShareRouteRegistration = registerShareRouteUntilSaved(link.share, route);
    return () => {
      registration.stop();
    };
  }, [link, route]);

  const linkRef: RefObject<ShareLinkState> = useRef<ShareLinkState>(link);
  linkRef.current = link;
  const endShareSession: () => void = useCallback(() => {
    const currentLink: ShareLinkState = linkRef.current;
    if (currentLink.status === ShareLinkStatus.ACTIVE) {
      void endShareOrLeaveItToServerExpiry(currentLink.share);
    }
    void clearActiveShare();
  }, []);

  return {
    shareUrl: shareUrlOf(link), shareStatus: judgeShareStatus(link, isSendingDelayed), isGuardianWatching,
    confirmBackgroundSharing, endShareSession
  };
}
