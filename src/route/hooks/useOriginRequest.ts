import { useState } from "react";
import type { LatLng } from "../../common/types/types";
import { getOriginErrorMessage } from "../../common/lib/location";
import { getFreshLocation } from "../../common/lib/userLocationManager";

export function useOriginRequest(initialOrigin: LatLng | undefined) {
  const [origin, setOrigin] = useState(initialOrigin);
  const [isOriginLoading, setIsOriginLoading] = useState(false);
  const [originError, setOriginError] = useState("");

  const requestOrigin = async () => {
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

  const applyManualOrigin = (manualOrigin: LatLng) => {
    setOrigin(manualOrigin);
    setOriginError("");
  };

  return { origin, isOriginLoading, originError, requestOrigin, applyManualOrigin };
}
