import { useEffect, useState } from "react";
import { getShareWatching } from "../api/share";
import { ShareLinkStatus } from "../enums/share";
import type { CreateShareResponse, ShareLinkState } from "../types/share";

const WATCHING_CHECK_INTERVAL_MS: number = 5000;

export function useGuardianWatching(link: ShareLinkState): boolean {
  const [isGuardianWatching, setIsGuardianWatching] = useState<boolean>(false);

  useEffect(() => {
    if (link.status !== ShareLinkStatus.ACTIVE) {
      setIsGuardianWatching(false);
      return;
    }
    const activeShare: CreateShareResponse = link.share;
    let isStopped: boolean = false;
    const check = async (): Promise<void> => {
      try {
        const isWatching: boolean = await getShareWatching(activeShare.token, activeShare.ownerSecret);
        if (!isStopped) {
          setIsGuardianWatching(isWatching);
        }
      } catch {
        if (!isStopped) {
          setIsGuardianWatching(false);
        }
      }
    };
    void check();
    const timer: ReturnType<typeof setInterval> = setInterval(() => void check(), WATCHING_CHECK_INTERVAL_MS);
    return () => {
      isStopped = true;
      clearInterval(timer);
    };
  }, [link]);

  return isGuardianWatching;
}
