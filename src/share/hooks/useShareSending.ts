import { useEffect, useRef, useState } from "react";
import type { RefObject } from "react";
import type { LatLng } from "../../common/types/types";
import { SHARE_LOCATION_INTERVAL_MILLISECONDS } from "../api/share";
import { startShareLocationLoop, type ShareLocationLoopHandle } from "../services/shareLocationLoop";
import { ShareLinkStatus, ShareStatus } from "../enums/share";
import { getShareStatus } from "../lib/shareStatus";
import type { CreateShareResponse, ShareLinkState, ShareRemaining, ShareTimer } from "../types/share";

const SENDING_DELAYED_CLEAR_MILLISECONDS: number = SHARE_LOCATION_INTERVAL_MILLISECONDS * 2;

type ShareTimeOverHandler = (dead: CreateShareResponse) => void;

/**
 * 공유가 활성인 동안 위치를 주기적으로 보냅니다.
 *
 * @param link 공유 링크 상태
 * @param livePosition 실시간 위치
 * @param remaining 남은 거리와 시간
 * @param onTimeOver 공유가 만료됐을 때 부를 함수
 * @param onBlocked 서버가 거절했을 때 부를 함수
 * @returns 화면에 보일 공유 상태
 */
export function useShareSending(
  link: ShareLinkState,
  livePosition: LatLng,
  remaining: ShareRemaining,
  onTimeOver: ShareTimeOverHandler,
  onBlocked: () => void,
): ShareStatus {
  const [isSendingDelayed, setIsSendingDelayed] = useState<boolean>(false);
  const livePositionRef: RefObject<LatLng> = useRef<LatLng>(livePosition);
  const remainingRef: RefObject<ShareRemaining> = useRef<ShareRemaining>(remaining);
  const onTimeOverRef: RefObject<ShareTimeOverHandler> = useRef<ShareTimeOverHandler>(onTimeOver);
  const onBlockedRef: RefObject<() => void> = useRef<() => void>(onBlocked);

  useEffect(() => {
    livePositionRef.current = livePosition;
    remainingRef.current = remaining;
    onTimeOverRef.current = onTimeOver;
    onBlockedRef.current = onBlocked;
  }, [livePosition, remaining, onTimeOver, onBlocked]);

  useEffect(() => {
    if (link.status !== ShareLinkStatus.ACTIVE) {
      return;
    }

    const activeShare: CreateShareResponse = link.share;
    setIsSendingDelayed(false);

    let clearDelayedTimer: ShareTimer = { isSet: false };
    const stopDelayedClear = (): void => {
      if (clearDelayedTimer.isSet) {
        clearTimeout(clearDelayedTimer.id);
        clearDelayedTimer = { isSet: false };
      }
    };

    const handle: ShareLocationLoopHandle = startShareLocationLoop(activeShare.token, {
      getLocation: () => livePositionRef.current,
      getRemaining: () => remainingRef.current,
      ownerSecret: activeShare.ownerSecret,
      onTimeOver: () => {
        stopDelayedClear();
        onTimeOverRef.current(activeShare);
      },
      onBlocked: () => {
        stopDelayedClear();
        onBlockedRef.current();
      },
      onError: () => {
        setIsSendingDelayed(true);
        stopDelayedClear();
        const id: ReturnType<typeof setTimeout> = setTimeout(() => {
          setIsSendingDelayed(false);
        }, SENDING_DELAYED_CLEAR_MILLISECONDS);
        clearDelayedTimer = { isSet: true, id };
      },
    });

    return () => {
      stopDelayedClear();
      handle.stop();
    };
  }, [link]);

  return getShareStatus(link, isSendingDelayed);
}
