import { useCallback, useEffect, useRef } from "react";
import type { RefObject } from "react";
import type { LatLng } from "../../common/types/types";
import { clearActiveShare } from "../api/shareStorage";
import { ShareStatus } from "../enums/share";
import { endShareOrLeaveItToServerExpiry } from "../services/shareEnd";
import { registerShareRouteUntilSaved, type ShareRouteRegistration } from "../services/shareRouteRegistration";
import type { CreateShareResponse, ShareRemaining, ShareRoute } from "../types/share";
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
  const { activeShare, linkStatus, renewAfterExpiry, stopAfterRejection }: ShareLink = useShareLink(etaMinutes);
  const isSendingDelayed: boolean = useShareLocationSending(
    activeShare, livePosition, remaining,
    (dead) => void renewAfterExpiry(dead), stopAfterRejection,
  );
  const isGuardianWatching: boolean = useGuardianWatching(activeShare);
  const { confirmBackgroundSharing }: BackgroundSharing = useBackgroundSharing(activeShare !== undefined);

  useEffect(() => {
    if (!activeShare) {
      return;
    }
    const registration: ShareRouteRegistration = registerShareRouteUntilSaved(activeShare, route);
    return () => {
      registration.stop();
    };
  }, [activeShare, route]);

  const activeShareRef: RefObject<CreateShareResponse | undefined> =
    useRef<CreateShareResponse | undefined>(activeShare);
  activeShareRef.current = activeShare;
  const endShareSession: () => void = useCallback(() => {
    const share: CreateShareResponse | undefined = activeShareRef.current;
    if (share) {
      void endShareOrLeaveItToServerExpiry(share);
    }
    void clearActiveShare();
  }, []);

  let shareStatus: ShareStatus = linkStatus;
  if (linkStatus === ShareStatus.OK && isSendingDelayed) {
    shareStatus = ShareStatus.DELAYED;
  }

  return {
    shareUrl: activeShare?.shareUrl ?? "", shareStatus, isGuardianWatching,
    confirmBackgroundSharing, endShareSession
  };
}
