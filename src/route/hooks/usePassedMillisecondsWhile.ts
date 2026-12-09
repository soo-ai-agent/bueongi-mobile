import { useEffect, useState } from "react";

const TICK_MILLISECONDS: number = 15_000;

/**
 * 조건이 켜진 동안 흐른 시간을 15초마다 갱신합니다.
 *
 * @param isActive 시간을 잴지 여부
 * @returns 흐른 시간(ms). 꺼져 있으면 0
 */
export function usePassedMillisecondsWhile(isActive: boolean): number {
  const [passedMilliseconds, setPassedMilliseconds] = useState<number>(0);

  useEffect(() => {
    if (!isActive) {
      return;
    }
    const startedAtMilliseconds: number = Date.now();
    const timer: ReturnType<typeof setInterval> = setInterval(
      () => setPassedMilliseconds(Date.now() - startedAtMilliseconds),
      TICK_MILLISECONDS,
    );
    return () => {
      clearInterval(timer);
      setPassedMilliseconds(0);
    };
  }, [isActive]);

  if (isActive) {
    return passedMilliseconds;
  }
  return 0;
}
