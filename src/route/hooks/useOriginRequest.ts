import { useCallback, useEffect, useRef, useState } from "react";
import type { RefObject } from "react";
import type { LatLng } from "../../common/types/types";
import { getOriginErrorMessage } from "../../common/lib/location";
import { getFreshLocation } from "../../common/lib/userLocationManager";

export interface OriginRequest {
  origin: LatLng | undefined;
  isOriginLoading: boolean;
  originError: string;
  requestOrigin: () => Promise<void>;
}

export function useOriginRequest(manualOrigin: LatLng | undefined): OriginRequest {
  const [gpsOrigin, setGpsOrigin] = useState<LatLng | undefined>(undefined);
  const origin: LatLng | undefined = gpsOrigin ?? manualOrigin;
  const [isOriginLoading, setIsOriginLoading] = useState<boolean>(false);
  const [originError, setOriginError] = useState<string>("");

  const requestOrigin: () => Promise<void> = useCallback(async (): Promise<void> => {
    setIsOriginLoading(true);
    setOriginError("");
    try {
      setGpsOrigin(await getFreshLocation());
    } catch (error) {
      let failure: Error;
      if (error instanceof Error) {
        failure = error;
      } else {
        failure = new Error("현재 위치 확인 실패");
      }
      setOriginError(getOriginErrorMessage(failure));
    } finally {
      setIsOriginLoading(false);
    }
  }, []);

  const hasRequestedOriginRef: RefObject<boolean> = useRef<boolean>(false);
  useEffect(() => {
    if (origin || hasRequestedOriginRef.current) {
      return;
    }
    hasRequestedOriginRef.current = true;
    void requestOrigin();
  }, [origin, requestOrigin]);

  let visibleOriginError: string = originError;
  if (manualOrigin) {
    visibleOriginError = "";
  }

  return { origin, isOriginLoading, originError: visibleOriginError, requestOrigin };
}
