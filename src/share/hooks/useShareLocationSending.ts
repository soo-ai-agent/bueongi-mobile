import { useEffect, useRef, useState } from "react";
import type { LatLng } from "../../common/types/types";
import { SHARE_LOCATION_INTERVAL_MS } from "../api/share";
import { startShareLocationLoop } from "../services/shareLocationLoop";
import type { CreateShareResponse, ShareRemaining } from "../types/share";

const SENDING_DELAYED_CLEAR_MS = SHARE_LOCATION_INTERVAL_MS * 2;

export function useShareLocationSending(
  activeShare: CreateShareResponse | undefined,
  livePosition: LatLng,
  remaining: ShareRemaining,
  onExpired: (dead: CreateShareResponse) => void,
) {
  const [isSendingDelayed, setIsSendingDelayed] = useState(false);
  const livePositionRef = useRef(livePosition);
  livePositionRef.current = livePosition;
  const remainingRef = useRef(remaining);
  remainingRef.current = remaining;
  const onExpiredRef = useRef(onExpired);
  onExpiredRef.current = onExpired;

  useEffect(() => {
    if (!activeShare) {
      return;
    }
    setIsSendingDelayed(false);
    let clearDelayedTimer: ReturnType<typeof setTimeout> | undefined;
    const cancelDelayedClear = () => {
      if (clearDelayedTimer !== undefined) {
        clearTimeout(clearDelayedTimer);
        clearDelayedTimer = undefined;
      }
    };
    const handle = startShareLocationLoop(activeShare.token, {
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
        }, SENDING_DELAYED_CLEAR_MS);
      },
    });
    return () => {
      cancelDelayedClear();
      handle.stop();
    };
  }, [activeShare]);

  return isSendingDelayed;
}
