import { useEffect, useRef, useState } from "react";
import type { LatLng } from "../../common/types/types";
import { SHARE_LOCATION_INTERVAL_MS } from "../api/share";
import { startShareLocationLoop, type ShareLocationLoopHandle } from "../services/shareLocationLoop";
import type { CreateShareResponse, ShareRemaining } from "../types/share";

/** 위치 전송 루프 하나만 책임진다. 반환값은 "전송이 지연되고 있는가". */
export function useShareLocationSending(
  activeShare: CreateShareResponse | undefined,
  livePosition: LatLng,
  remaining: ShareRemaining,
  onExpired: (dead: CreateShareResponse) => void,
): boolean {
  const [isSendingDelayed, setIsSendingDelayed] = useState(false);
  const livePositionRef = useRef(livePosition);
  livePositionRef.current = livePosition;
  const remainingRef = useRef<ShareRemaining>(remaining);
  remainingRef.current = remaining;
  const onExpiredRef = useRef(onExpired);
  onExpiredRef.current = onExpired;

  useEffect(() => {
    if (!activeShare) {
      return;
    }
    setIsSendingDelayed(false);
    let clearDelayedTimer: NodeJS.Timeout | undefined;
    const cancelDelayedClear = () => {
      if (clearDelayedTimer !== undefined) {
        clearTimeout(clearDelayedTimer);
        clearDelayedTimer = undefined;
      }
    };
    const handle: ShareLocationLoopHandle = startShareLocationLoop(activeShare.token, {
      getLocation: () => livePositionRef.current,
      getRemaining: () => remainingRef.current,
      ownerSecret: activeShare.ownerSecret,
      onExpired: () => {
        cancelDelayedClear();
        onExpiredRef.current(activeShare);
      },
      onError: () => {
        setIsSendingDelayed(true);
        cancelDelayedClear();
        clearDelayedTimer = setTimeout(() => {
          setIsSendingDelayed(false);
        }, SHARE_LOCATION_INTERVAL_MS * 2);
      },
    });
    return () => {
      cancelDelayedClear();
      handle.stop();
    };
  }, [activeShare]);

  return isSendingDelayed;
}
