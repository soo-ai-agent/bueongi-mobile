import { useCallback, useRef } from "react";
import type { RefObject } from "react";
import { clearActiveShare } from "../api/shareStorage";
import { ShareLinkStatus } from "../enums/share";
import { endShareOrLeaveItToServerExpiry } from "../services/shareEnd";
import type { ShareLinkState } from "../types/share";

export function useShareEnd(link: ShareLinkState): () => void {
  const linkRef: RefObject<ShareLinkState> = useRef<ShareLinkState>(link);
  linkRef.current = link;

  return useCallback((): void => {
    const currentLink: ShareLinkState = linkRef.current;
    if (currentLink.status === ShareLinkStatus.ACTIVE) {
      void endShareOrLeaveItToServerExpiry(currentLink.share);
    }
    void clearActiveShare();
  }, []);
}
