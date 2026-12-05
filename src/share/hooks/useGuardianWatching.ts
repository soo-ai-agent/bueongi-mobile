import { useEffect, useState } from "react";
import { getShareWatching } from "../api/share";
import type { CreateShareResponse } from "../types/share";

const WATCHING_CHECK_INTERVAL_MS = 5000;

export function useGuardianWatching(activeShare: CreateShareResponse | undefined) {
  const [isGuardianWatching, setIsGuardianWatching] = useState(false);

  useEffect(() => {
    if (!activeShare) {
      setIsGuardianWatching(false);
      return;
    }
    let isStopped = false;
    const check = async () => {
      try {
        const isWatching = await getShareWatching(activeShare.token, activeShare.ownerSecret);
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
    const timer = setInterval(() => void check(), WATCHING_CHECK_INTERVAL_MS);
    return () => {
      isStopped = true;
      clearInterval(timer);
    };
  }, [activeShare]);

  return isGuardianWatching;
}
