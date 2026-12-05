import { useCallback, useEffect, useRef, useState } from "react";
import { createShare, isShareExpired } from "../api/share";
import { loadActiveShare, saveActiveShare, clearActiveShare } from "../api/shareStorage";
import { ShareExpiresHours, ShareStatus } from "../enums/share";
import type { CreateShareResponse } from "../types/share";

const SECONDS_PER_MINUTE = 60;

export function useShareLink(etaMinutes: number) {
  const [activeShare, setActiveShare] = useState<CreateShareResponse>();
  const [linkStatus, setLinkStatus] = useState(ShareStatus.OK);
  const initialEtaMinutesRef = useRef(etaMinutes);

  useEffect(() => {
    let isCancelled = false;
    const ensureShare = async () => {
      const existing = await loadActiveShare();
      if (isCancelled) {
        return;
      }
      if (existing) {
        setActiveShare(existing);
        return;
      }
      try {
        const created = await createShare(ShareExpiresHours.ONE, initialEtaMinutesRef.current * SECONDS_PER_MINUTE);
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
  const renewAfterExpiry = useCallback(async (dead: CreateShareResponse) => {
    if (isShareExpired(dead)) {
      setLinkStatus(ShareStatus.EXPIRED);
      return;
    }
    await clearActiveShare();
    try {
      const created = await createShare(ShareExpiresHours.ONE, initialEtaMinutesRef.current * SECONDS_PER_MINUTE);
      setActiveShare(created);
      await saveActiveShare(created);
    } catch {
      setLinkStatus(ShareStatus.FAILED);
    }
  }, []);

  return { activeShare, linkStatus, renewAfterExpiry };
}
