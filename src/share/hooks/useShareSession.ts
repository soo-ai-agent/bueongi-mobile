import { useCallback, useEffect, useRef } from "react";
import type { LatLng } from "../../common/types/types";
import { endShare, saveShareRoute } from "../api/share";
import { clearActiveShare } from "../api/shareStorage";
import { ShareStatus } from "../enums/share";
import type { ShareRemaining, ShareRoute } from "../types/share";
import { useShareLink } from "./useShareLink";
import { useShareLocationSending } from "./useShareLocationSending";
import { useGuardianWatching } from "./useGuardianWatching";
import { useBackgroundSharing } from "./useBackgroundSharing";

export function useShareSession(
  livePosition: LatLng,
  remaining: ShareRemaining,
  etaMinutes: number,
  route: ShareRoute,
) {
  const { activeShare, linkStatus, renewAfterExpiry } = useShareLink(etaMinutes);
  const isSendingDelayed = useShareLocationSending(
    activeShare, livePosition, remaining,
    (dead) => void renewAfterExpiry(dead),
  );
  const isGuardianWatching = useGuardianWatching(activeShare);
  const { confirmBackgroundSharing } = useBackgroundSharing(activeShare !== undefined);

  useEffect(() => {
    if (!activeShare) {
      return;
    }
    // 실패해도 위치 공유는 이어진다 — 보호자 지도에 경로선만 빠지고, 다음 경로 변경 때 다시 보낸다.
    void saveShareRoute(activeShare.token, activeShare.ownerSecret, route).catch(() => undefined);
  }, [activeShare, route]);

  const activeShareRef = useRef(activeShare);
  activeShareRef.current = activeShare;
  const endShareSession = useCallback(() => {
    const share = activeShareRef.current;
    if (share) {
      void endShare(share.token, share.ownerSecret).catch(() => undefined);
    }
    void clearActiveShare();
  }, []);

  let shareStatus = linkStatus;
  if (linkStatus === ShareStatus.OK && isSendingDelayed) {
    shareStatus = ShareStatus.DELAYED;
  }

  return {
    shareUrl: activeShare?.shareUrl ?? "", shareStatus, isGuardianWatching,
    confirmBackgroundSharing, endShareSession
  };
}

export type ShareSession = ReturnType<typeof useShareSession>;
