import { useEffect, useState } from "react";

const SPLASH_MINIMUM_MILLISECONDS: number = 3_000;

/**
 * 스플래시를 최소 시간만큼 보여 줍니다.
 *
 * @returns 최소 시간이 지났으면 true
 */
export function useSplashDelay(): boolean {
  const [isDone, setIsDone] = useState<boolean>(false);

  useEffect(() => {
    const timeout: ReturnType<typeof setTimeout> = setTimeout(() => {
      setIsDone(true);
    }, SPLASH_MINIMUM_MILLISECONDS);

    return () => clearTimeout(timeout);
  }, []);

  return isDone;
}
