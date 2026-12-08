import { useEffect, useRef, useState } from "react";
import type { RefObject } from "react";
import type { LatLng } from "../../common/types/types";
import { SHARE_LOCATION_INTERVAL_MS } from "../api/share";
import { startShareLocationLoop, type ShareLocationLoopHandle } from "../services/shareLocationLoop";
import { ShareLinkStatus, ShareStatus } from "../enums/share";
import { judgeShareStatus } from "../lib/shareStatus";
import type { CreateShareResponse, ShareLinkState, ShareRemaining } from "../types/share";

const SENDING_DELAYED_CLEAR_MS: number = SHARE_LOCATION_INTERVAL_MS * 2;

type ShareExpiredHandler = (dead: CreateShareResponse) => void;

/**
 * 공유가 활성인 동안 위치를 주기적으로 보냅니다.
 *
 * @param link 공유 링크 상태
 * @param livePosition 실시간 위치
 * @param remaining 남은 거리와 시간
 * @param onExpired 공유가 만료됐을 때 부를 함수
 * @param onRejected 서버가 거절했을 때 부를 함수
 * @returns 화면에 보일 공유 상태
 */
export function useShareLocationSending(
  link: ShareLinkState,
  livePosition: LatLng,
  remaining: ShareRemaining,
  onExpired: ShareExpiredHandler,
  onRejected: () => void,
): ShareStatus {
  const [isSendingDelayed, setIsSendingDelayed] = useState<boolean>(false);
  const livePositionRef: RefObject<LatLng> = useRef<LatLng>(livePosition);
  const remainingRef: RefObject<ShareRemaining> = useRef<ShareRemaining>(remaining);
  const onExpiredRef: RefObject<ShareExpiredHandler> = useRef<ShareExpiredHandler>(onExpired);
  const onRejectedRef: RefObject<() => void> = useRef<() => void>(onRejected);

  useEffect(() => {
    livePositionRef.current = livePosition;
    remainingRef.current = remaining;
    onExpiredRef.current = onExpired;
    onRejectedRef.current = onRejected;
  }, [livePosition, remaining, onExpired, onRejected]);

  useEffect(() => {
    if (link.status !== ShareLinkStatus.ACTIVE) {
      return;
    }
    const activeShare: CreateShareResponse = link.share;
    setIsSendingDelayed(false);
    let clearDelayedTimer: ReturnType<typeof setTimeout> | undefined;
    const cancelDelayedClear = (): void => {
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
      onRejected: () => {
        cancelDelayedClear();
        onRejectedRef.current();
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
  }, [link]);

  return judgeShareStatus(link, isSendingDelayed);
}
