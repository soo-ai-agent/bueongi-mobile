import { useRef, type RefObject } from "react";
import { requestAdTracking } from "../services/adTracking";

export interface AdTrackingRequest {
  askTracking: () => Promise<void>;
}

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
