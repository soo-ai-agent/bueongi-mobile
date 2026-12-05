import { useEffect, useState } from "react";

const SPLASH_MINIMUM_MS: number = 3_000;

export function useSplashDelay(): boolean {
  const [isDone, setIsDone] = useState<boolean>(false);

  useEffect(() => {
    const timeout: ReturnType<typeof setTimeout> = setTimeout(() => {
      setIsDone(true);
    }, SPLASH_MINIMUM_MS);

    return () => clearTimeout(timeout);
  }, []);

  return isDone;
}
