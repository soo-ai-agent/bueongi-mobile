import { useCallback, useEffect, useRef, useState } from "react";
import type { RefObject } from "react";
import { loadActiveShare, saveActiveShare } from "../api/shareStorage";
import { ShareStatus } from "../enums/share";
import { issueShare, reissueLostShare, type ShareReissue } from "../services/shareIssue";
import type { CreateShareResponse } from "../types/share";

export interface ShareLink {
  activeShare: CreateShareResponse | undefined;
  linkStatus: ShareStatus;
  renewAfterExpiry: (dead: CreateShareResponse) => Promise<void>;
}

export function useShareLink(etaMinutes: number): ShareLink {
  const [activeShare, setActiveShare] = useState<CreateShareResponse>();
  const [linkStatus, setLinkStatus] = useState<ShareStatus>(ShareStatus.OK);
  const initialEtaMinutesRef: RefObject<number> = useRef<number>(etaMinutes);

  useEffect(() => {
    let isCancelled: boolean = false;
    const ensureShare = async (): Promise<void> => {
      const existing: CreateShareResponse | undefined = await loadActiveShare();
      if (isCancelled) {
        return;
      }
      if (existing) {
        setActiveShare(existing);
        return;
      }
      try {
        const created: CreateShareResponse = await issueShare(initialEtaMinutesRef.current);
        if (isCancelled) {
          return;
        }
        setActiveShare(created);
        await saveActiveShare(created);
      } catch {
        if (!isCancelled) {
          setLinkStatus(ShareStatus.FAILED);
        }
      }
    };
    void ensureShare();
    return () => {
      isCancelled = true;
    };
  }, []);

  const renewAfterExpiry: ShareLink["renewAfterExpiry"] = useCallback(async (dead: CreateShareResponse) => {
    const reissue: ShareReissue = await reissueLostShare(dead, initialEtaMinutesRef.current);
    if (reissue.status !== ShareStatus.OK) {
      setLinkStatus(reissue.status);
      return;
    }
    setActiveShare(reissue.share);
    await saveActiveShare(reissue.share);
  }, []);

  return { activeShare, linkStatus, renewAfterExpiry };
}
