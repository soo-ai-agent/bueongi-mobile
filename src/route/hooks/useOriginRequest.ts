import { useState } from "react";
import type { LatLng } from "../../common/types/types";
import { getOriginErrorMessage } from "../../common/lib/location";
import { getFreshLocation } from "../../common/lib/userLocationManager";

export interface OriginRequest {
  origin: LatLng | undefined;
  isOriginLoading: boolean;
  originError: string;
  requestOrigin: () => Promise<void>;
  applyManualOrigin: (manualOrigin: LatLng) => void;
}

export function useOriginRequest(initialOrigin: LatLng | undefined): OriginRequest {
  const [origin, setOrigin] = useState<LatLng | undefined>(initialOrigin);
  const [isOriginLoading, setIsOriginLoading] = useState<boolean>(false);
  const [originError, setOriginError] = useState<string>("");

  const requestOrigin = async (): Promise<void> => {
    setIsOriginLoading(true);
    setOriginError("");
    try {
      setOrigin(await getFreshLocation());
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
  };

  const applyManualOrigin = (manualOrigin: LatLng): void => {
    setOrigin(manualOrigin);
    setOriginError("");
  };

  return { origin, isOriginLoading, originError, requestOrigin, applyManualOrigin };
}
