import { useCallback, useEffect, useRef, useState } from "react";
import type { RefObject } from "react";
import { clearActiveShare } from "../api/shareStorage";
import { ShareIssueStatus, ShareLinkStatus } from "../enums/share";
import { endShareSafely } from "../services/shareEnd";
import { makeLostShareAgain, startShare, type ShareIssue } from "../services/shareIssue";
import { isShareActive, getShareUrl } from "../lib/shareStatus";
import type { CreateShareResponse, ShareLinkState } from "../types/share";

export interface ShareLink {
  link: ShareLinkState;
  isShareActive: boolean;
  shareUrl: string;
  startAgainAfterExpiry: (dead: CreateShareResponse) => Promise<void>;
  stopAfterRejection: () => void;
  endShare: () => void;
}

/**
 * 공유 링크를 발급하고, 만료 재발급과 종료를 처리합니다.
 *
 * @param etaMinutes 처음 예상 소요 시간(분)
 * @returns 링크 상태, 공유 주소와 재발급, 중단, 종료 함수
 */
export function useShareLink(etaMinutes: number): ShareLink {
  const [link, setLink] = useState<ShareLinkState>({ status: ShareLinkStatus.PREPARING });
  const initialEtaMinutesRef: RefObject<number> = useRef<number>(etaMinutes);
  const isStoppedRef: RefObject<boolean> = useRef<boolean>(false);
  const linkRef: RefObject<ShareLinkState> = useRef<ShareLinkState>(link);

  useEffect(() => {
    linkRef.current = link;
  }, [link]);

  const showIssue: (issue: ShareIssue) => void = useCallback((issue: ShareIssue): void => {
    switch (issue.status) {
      case ShareIssueStatus.READY:
        setLink({ status: ShareLinkStatus.ACTIVE, share: issue.share });
        return;
      case ShareIssueStatus.EXPIRED:
        setLink({ status: ShareLinkStatus.EXPIRED });
        return;
      case ShareIssueStatus.FAILED:
        setLink({ status: ShareLinkStatus.FAILED });
        return;
      case ShareIssueStatus.CANCELLED:
        return;
      default: {
        const unhandled: never = issue;
        return unhandled;
      }
    }
  }, []);

  useEffect(() => {
    let isEffectCancelled: boolean = false;
    isStoppedRef.current = false;
    const isCancelled = (): boolean => isEffectCancelled || isStoppedRef.current;
    const startAndShowShare = async (): Promise<void> => {
      const issue: ShareIssue = await startShare(initialEtaMinutesRef.current, isCancelled);
      if (!isCancelled()) {
        showIssue(issue);
      }
    };

    void startAndShowShare();
    return () => {
      isEffectCancelled = true;
      isStoppedRef.current = true;
    };
  }, [showIssue]);

  const startAgainAfterExpiry: ShareLink["startAgainAfterExpiry"] = useCallback(async (dead: CreateShareResponse) => {
    setLink({ status: ShareLinkStatus.PREPARING });

    const isCancelled = (): boolean => isStoppedRef.current;
    const issue: ShareIssue = await makeLostShareAgain(dead, initialEtaMinutesRef.current, isCancelled);
    if (!isCancelled()) {
      showIssue(issue);
    }
  }, [showIssue]);

  const stopAfterRejection: () => void = useCallback((): void => {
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
    startAgainAfterExpiry,
    stopAfterRejection,
    endShare,
  };
}
