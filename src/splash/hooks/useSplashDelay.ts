import { useEffect, useState } from "react";

const SPLASH_MINIMUM_MS: number = 3_000;

/** 최초 실행에서 스플래시를 최소 3초 보여줍니다. */
export function useSplashDelay(): boolean {
  const [isDone, setIsDone] = useState(false);

  useEffect(() => {
    const timeout = setTimeout(() => {
      setIsDone(true);
    }, SPLASH_MINIMUM_MS);

    return () => clearTimeout(timeout);
  }, []);

  return isDone;
}
