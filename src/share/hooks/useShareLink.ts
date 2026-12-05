import { useCallback, useEffect, useRef, useState } from "react";
import type { RefObject } from "react";
import { createShare, isShareExpired } from "../api/share";
import { loadActiveShare, saveActiveShare, clearActiveShare } from "../api/shareStorage";
import { ShareExpiresHours, ShareStatus } from "../enums/share";
import type { CreateShareResponse } from "../types/share";

const SECONDS_PER_MINUTE: number = 60;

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
        const created: CreateShareResponse = await createShare(
          ShareExpiresHours.ONE,
          initialEtaMinutesRef.current * SECONDS_PER_MINUTE,
        );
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

  /** 세션은 서버 메모리에만 있어 재시작하면 지워진다 — 만료 전 404 면 새 링크로 이어 간다. */
  const renewAfterExpiry: ShareLink["renewAfterExpiry"] = useCallback(async (dead: CreateShareResponse) => {
    if (isShareExpired(dead)) {
      setLinkStatus(ShareStatus.EXPIRED);
      return;
    }
    await clearActiveShare();
    try {
      const created: CreateShareResponse = await createShare(
        ShareExpiresHours.ONE,
        initialEtaMinutesRef.current * SECONDS_PER_MINUTE,
      );
      setActiveShare(created);
      await saveActiveShare(created);
    } catch {
      setLinkStatus(ShareStatus.FAILED);
    }
  }, []);

  return { activeShare, linkStatus, renewAfterExpiry };
}
