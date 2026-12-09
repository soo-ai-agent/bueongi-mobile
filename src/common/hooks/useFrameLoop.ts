import { useEffect, useState } from "react";

const FRAME_DURATION_MILLISECONDS: number = 90;
const FIRST_FRAME: number = 0;

/**
 * 켜져 있는 동안 스프라이트 프레임을 차례로 넘깁니다.
 *
 * @param active 움직일지 여부
 * @param frameCount 프레임 수
 * @returns 현재 프레임 번호. 꺼져 있으면 0
 */
export function useFrameLoop(active: boolean, frameCount: number): number {
  const [frame, setFrame] = useState<number>(FIRST_FRAME);

  useEffect(() => {
    if (!active) {
      return;
    }

    const timer: ReturnType<typeof setInterval> = setInterval(() => {
      setFrame((current: number): number => (current + 1) % frameCount);
    }, FRAME_DURATION_MILLISECONDS);

    return (): void => clearInterval(timer);
  }, [active, frameCount]);

  if (active) {
    return frame;
  }
  return FIRST_FRAME;
}
