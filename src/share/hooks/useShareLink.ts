import { useCallback, useEffect, useRef, useState } from "react";
import type { RefObject } from "react";
import { clearActiveShare } from "../api/shareStorage";
import { ShareIssueStatus, ShareStatus } from "../enums/share";
import { reissueLostShare, startShare, type ShareIssue } from "../services/shareIssue";
import type { CreateShareResponse } from "../types/share";

export interface ShareLink {
  activeShare: CreateShareResponse | undefined;
  linkStatus: ShareStatus;
  renewAfterExpiry: (dead: CreateShareResponse) => Promise<void>;
  stopAfterRejection: () => void;
}

export function useShareLink(etaMinutes: number): ShareLink {
  const [activeShare, setActiveShare] = useState<CreateShareResponse>();
  const [linkStatus, setLinkStatus] = useState<ShareStatus>(ShareStatus.OK);
  const initialEtaMinutesRef: RefObject<number> = useRef<number>(etaMinutes);
  const isUnmountedRef: RefObject<boolean> = useRef<boolean>(false);

  const showIssue: (issue: ShareIssue) => void = useCallback((issue: ShareIssue): void => {
    switch (issue.status) {
      case ShareIssueStatus.READY:
        setActiveShare(issue.share);
        return;
      case ShareIssueStatus.EXPIRED:
        setLinkStatus(ShareStatus.EXPIRED);
        return;
      case ShareIssueStatus.FAILED:
        setLinkStatus(ShareStatus.FAILED);
        return;
      case ShareIssueStatus.CANCELLED:
        return;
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
    setActiveShare(undefined);
    const isCancelled = (): boolean => isUnmountedRef.current;
    const issue: ShareIssue = await reissueLostShare(dead, initialEtaMinutesRef.current, isCancelled);
    if (!isCancelled()) {
      showIssue(issue);
    }
  }, [showIssue]);

  const stopAfterRejection: () => void = useCallback((): void => {
    setActiveShare(undefined);
    setLinkStatus(ShareStatus.FAILED);
    void clearActiveShare();
  }, []);

  return { activeShare, linkStatus, renewAfterExpiry, stopAfterRejection };
}
