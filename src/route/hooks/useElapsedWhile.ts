import { useEffect, useState } from "react";

const TICK_MS: number = 15_000;

/**
 * 조건이 켜진 동안 흐른 시간을 15초마다 갱신합니다.
 *
 * @param isActive 시간을 잴지 여부
 * @returns 흐른 시간(ms). 꺼져 있으면 0
 */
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

  if (isActive) {
    return elapsedMs;
  }
  return 0;
}
