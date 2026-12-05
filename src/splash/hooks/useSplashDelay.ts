import { useEffect, useState } from "react";

const SPLASH_MINIMUM_MS = 3_000;

export function useSplashDelay() {
  const [isDone, setIsDone] = useState(false);

  useEffect(() => {
    const timeout = setTimeout(() => {
      setIsDone(true);
    }, SPLASH_MINIMUM_MS);

    return () => clearTimeout(timeout);
  }, []);

  return isDone;
}
