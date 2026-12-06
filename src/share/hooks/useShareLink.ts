import { useCallback, useEffect, useRef, useState } from "react";
import type { RefObject } from "react";
import { clearActiveShare } from "../api/shareStorage";
import { ShareIssueStatus, ShareLinkStatus } from "../enums/share";
import { reissueLostShare, startShare, type ShareIssue } from "../services/shareIssue";
import type { CreateShareResponse, ShareLinkState } from "../types/share";

export interface ShareLink {
  link: ShareLinkState;
  renewAfterExpiry: (dead: CreateShareResponse) => Promise<void>;
  stopAfterRejection: () => void;
}

export function useShareLink(etaMinutes: number): ShareLink {
  const [link, setLink] = useState<ShareLinkState>({ status: ShareLinkStatus.PREPARING });
  const initialEtaMinutesRef: RefObject<number> = useRef<number>(etaMinutes);
  const isUnmountedRef: RefObject<boolean> = useRef<boolean>(false);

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
    let isCancelled: boolean = false;
    isUnmountedRef.current = false;
    const ensureShare = async (): Promise<void> => {
      const issue: ShareIssue = await startShare(initialEtaMinutesRef.current, () => isCancelled);
      if (!isCancelled) {
        showIssue(issue);
      }
    };
    void ensureShare();
    return () => {
      isCancelled = true;
      isUnmountedRef.current = true;
    };
  }, [showIssue]);

  const renewAfterExpiry: ShareLink["renewAfterExpiry"] = useCallback(async (dead: CreateShareResponse) => {
    setLink({ status: ShareLinkStatus.PREPARING });
    const isCancelled = (): boolean => isUnmountedRef.current;
    const issue: ShareIssue = await reissueLostShare(dead, initialEtaMinutesRef.current, isCancelled);
    if (!isCancelled()) {
      showIssue(issue);
    }
  }, [showIssue]);

  const stopAfterRejection: () => void = useCallback((): void => {
    setLink({ status: ShareLinkStatus.FAILED });
    void clearActiveShare();
  }, []);

  return { link, renewAfterExpiry, stopAfterRejection };
}
