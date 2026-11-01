import { useEffect, useState } from "react";
import { getShareWatching } from "../api/share";
import type { CreateShareResponse } from "../types/share";

const WATCHING_CHECK_INTERVAL_MS: number = 5000;

/** 보호자가 공유 페이지를 보고 있는지 주기 확인 하나만 책임진다. */
export function useGuardianWatching(activeShare: CreateShareResponse | undefined): boolean {
  const [isGuardianWatching, setIsGuardianWatching] = useState(false);

  useEffect(() => {
    if (!activeShare) {
      setIsGuardianWatching(false);
      return;
    }
    let isStopped: boolean = false;
    const check = async () => {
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
    const timer: NodeJS.Timeout = setInterval(() => void check(), WATCHING_CHECK_INTERVAL_MS);
    return () => {
      isStopped = true;
      clearInterval(timer);
    };
  }, [activeShare]);

  return isGuardianWatching;
}
