import { useEffect, useState } from "react";

const TICK_MS: number = 15_000;

export function useElapsedWhile(isActive: boolean): number {
  const [elapsedMs, setElapsedMs] = useState<number>(0);

  useEffect(() => {
    if (!isActive) {
      return;
    }
    const startedAtMs: number = Date.now();
    const timer: ReturnType<typeof setInterval> = setInterval(() => setElapsedMs(Date.now() - startedAtMs), TICK_MS);
    return () => {
      clearInterval(timer);
      setElapsedMs(0);
    };
  }, [isActive]);

  return isActive ? elapsedMs : 0;
}
