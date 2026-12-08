import { useRef, type RefObject } from "react";
import { requestAdTracking } from "../services/adTracking";

export interface AdTrackingRequest {
  askTracking: () => Promise<void>;
}

/**
 * 광고 추적 허용을 한 번만 묻습니다.
 *
 * @param onDone 묻기가 끝나면 부를 함수
 * @returns 추적 허용을 묻는 함수
 */
export function useAdTrackingRequest(onDone: () => void): AdTrackingRequest {
  const isAskingRef: RefObject<boolean> = useRef<boolean>(false);

  const askTracking = async (): Promise<void> => {
    if (isAskingRef.current) {
      return;
    }

    isAskingRef.current = true;
    await requestAdTracking();
    onDone();
  };

  return { askTracking };
}
