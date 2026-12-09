import { useCallback, useEffect, useRef, useState } from "react";
import type { RefObject } from "react";
import { clearActiveShare } from "../api/shareStorage";
import { ShareStartStatus, ShareLinkStatus } from "../enums/share";
import { endShareSafely } from "../services/shareEnd";
import { makeLostShareAgain, startShare, type ShareStartResult } from "../services/shareStart";
import { isShareActive, getShareUrl } from "../lib/shareStatus";
import type { CreateShareResponse, ShareLinkState } from "../types/share";

export interface ShareLink {
  link: ShareLinkState;
  isShareActive: boolean;
  shareUrl: string;
  startAgainWhenTimeOver: (dead: CreateShareResponse) => Promise<void>;
  stopAfterBlocked: () => void;
  endShare: () => void;
}

/**
 * 공유 링크를 발급하고, 만료 재발급과 종료를 처리합니다.
 *
 * @param routeMinutes 처음 예상 소요 시간(분)
 * @returns 링크 상태, 공유 주소와 재발급, 중단, 종료 함수
 */
export function useShareLink(routeMinutes: number): ShareLink {
  const [link, setLink] = useState<ShareLinkState>({ status: ShareLinkStatus.PREPARING });
  const firstRouteMinutesRef: RefObject<number> = useRef<number>(routeMinutes);
  const isStoppedRef: RefObject<boolean> = useRef<boolean>(false);
  const linkRef: RefObject<ShareLinkState> = useRef<ShareLinkState>(link);

  useEffect(() => {
    linkRef.current = link;
  }, [link]);

  const showStartResult: (result: ShareStartResult) => void = useCallback((result: ShareStartResult): void => {
    switch (result.status) {
      case ShareStartStatus.READY:
        setLink({ status: ShareLinkStatus.ACTIVE, share: result.share });
        return;
      case ShareStartStatus.TIME_OVER:
        setLink({ status: ShareLinkStatus.TIME_OVER });
        return;
      case ShareStartStatus.FAILED:
        setLink({ status: ShareLinkStatus.FAILED });
        return;
      case ShareStartStatus.CANCELLED:
        return;
      default: {
        const missed: never = result;
        return missed;
      }
    }
  }, []);

  useEffect(() => {
    let isEffectCancelled: boolean = false;
    isStoppedRef.current = false;
    const isCancelled = (): boolean => isEffectCancelled || isStoppedRef.current;
    const startAndShowShare = async (): Promise<void> => {
      const startResult: ShareStartResult = await startShare(firstRouteMinutesRef.current, isCancelled);
      if (!isCancelled()) {
        showStartResult(startResult);
      }
    };

    void startAndShowShare();
    return () => {
      isEffectCancelled = true;
      isStoppedRef.current = true;
    };
  }, [showStartResult]);

  const startAgainWhenTimeOver: ShareLink["startAgainWhenTimeOver"] = useCallback(async (dead: CreateShareResponse) => {
    setLink({ status: ShareLinkStatus.PREPARING });

    const isCancelled = (): boolean => isStoppedRef.current;
    const startResult: ShareStartResult = await makeLostShareAgain(dead, firstRouteMinutesRef.current, isCancelled);
    if (!isCancelled()) {
      showStartResult(startResult);
    }
  }, [showStartResult]);

  const stopAfterBlocked: () => void = useCallback((): void => {
    setLink({ status: ShareLinkStatus.FAILED });
    void clearActiveShare();
  }, []);

  const endShare: () => void = useCallback((): void => {
    isStoppedRef.current = true;

    const currentLink: ShareLinkState = linkRef.current;
    if (currentLink.status === ShareLinkStatus.ACTIVE) {
      void endShareSafely(currentLink.share);
    }

    void clearActiveShare();
  }, []);

  return {
    link,
    isShareActive: isShareActive(link),
    shareUrl: getShareUrl(link),
    startAgainWhenTimeOver,
    stopAfterBlocked,
    endShare,
  };
}
