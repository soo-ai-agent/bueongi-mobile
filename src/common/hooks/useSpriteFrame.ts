import { useEffect, useState } from "react";

const FRAME_DURATION_MS: number = 90;
const RESTING_FRAME: number = 0;

export function useSpriteFrame(active: boolean, frameCount: number): number {
  const [frame, setFrame] = useState<number>(RESTING_FRAME);

  useEffect(() => {
    if (!active) {
      return;
    }
    const timer: ReturnType<typeof setInterval> = setInterval(() => {
      setFrame((current: number): number => (current + 1) % frameCount);
    }, FRAME_DURATION_MS);
    return (): void => clearInterval(timer);
  }, [active, frameCount]);

  return active ? frame : RESTING_FRAME;
}
