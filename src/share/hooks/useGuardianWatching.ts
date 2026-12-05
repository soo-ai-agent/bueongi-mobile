import { useEffect, useState } from "react";
import { getShareWatching } from "../api/share";
import type { CreateShareResponse } from "../types/share";

const WATCHING_CHECK_INTERVAL_MS: number = 5000;

export function useGuardianWatching(activeShare: CreateShareResponse | undefined): boolean {
  const [isGuardianWatching, setIsGuardianWatching] = useState<boolean>(false);

  useEffect(() => {
    if (!activeShare) {
      setIsGuardianWatching(false);
      return;
    }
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
  }, [activeShare]);

  return isGuardianWatching;
}
