import { useCallback, useEffect, useRef, useState } from "react";
import { createShare, isShareExpired } from "../api/share";
import { loadActiveShare, saveActiveShare, clearActiveShare } from "../api/shareStorage";
import { ShareExpiresHours, ShareStatus } from "../enums/share";
import type { CreateShareResponse } from "../types/share";

export interface ShareLink {
  activeShare: CreateShareResponse | undefined;
  /** OK · FAILED · EXPIRED 만 낸다 — 전송 지연(DELAYED)은 조립 훅이 얹는다. */
  linkStatus: ShareStatus;
  renewAfterExpiry: (dead: CreateShareResponse) => Promise<void>;
}

/** 공유 링크 확보 하나만 책임진다 — 저장분 복구, 새로 생성, 만료 전 404 승계. */
export function useShareLink(etaMinutes: number): ShareLink {
  const [activeShare, setActiveShare] = useState<CreateShareResponse>();
  const [linkStatus, setLinkStatus] = useState<ShareStatus>(ShareStatus.OK);
  const initialEtaMinutesRef = useRef(etaMinutes);

  useEffect(() => {
    let isCancelled: boolean = false;
    const ensureShare = async () => {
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
          initialEtaMinutesRef.current * 60,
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
  const renewAfterExpiry = useCallback(async (dead: CreateShareResponse): Promise<void> => {
    if (isShareExpired(dead)) {
      setLinkStatus(ShareStatus.EXPIRED);
      return;
    }
    await clearActiveShare();
    try {
      const created: CreateShareResponse = await createShare(
        ShareExpiresHours.ONE,
        initialEtaMinutesRef.current * 60,
      );
      setActiveShare(created);
      await saveActiveShare(created);
    } catch {
      setLinkStatus(ShareStatus.FAILED);
    }
  }, []);

  return { activeShare, linkStatus, renewAfterExpiry };
}
