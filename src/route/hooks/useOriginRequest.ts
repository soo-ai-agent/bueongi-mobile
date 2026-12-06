import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { RefObject } from "react";
import type { CarriedOrigin } from "../../common/types/types";
import { LocationResultMessages } from "../../common/enums/messages";
import { OriginSource } from "../../common/enums/route";
import { getOriginErrorMessage } from "../../common/lib/location";
import { getFreshLocation } from "../../common/lib/userLocationManager";
import { OriginStatus } from "../enums/origin";
import { pickOriginState } from "../lib/origin";
import type { OriginState } from "../types/origin";

export interface OriginRequest {
  originState: OriginState;
  requestOrigin: () => Promise<void>;
}

export function useOriginRequest(carriedOrigin: CarriedOrigin): OriginRequest {
  const [gpsState, setGpsState] = useState<OriginState>({ status: OriginStatus.LOCATING });
  const originState: OriginState = useMemo<OriginState>(
    (): OriginState => pickOriginState(carriedOrigin, gpsState),
    [carriedOrigin, gpsState],
  );

  const requestOrigin: () => Promise<void> = useCallback(async (): Promise<void> => {
    setGpsState({ status: OriginStatus.LOCATING });
    try {
      setGpsState({
        status: OriginStatus.READY, origin: { source: OriginSource.GPS, position: await getFreshLocation() }
      });
    } catch (error) {
      let message: string;
      if (error instanceof Error) {
        message = getOriginErrorMessage(error);
      } else {
        message = LocationResultMessages.ORIGIN_RETRY_LATER;
      }
      setGpsState({ status: OriginStatus.FAILED, message });
    }
  }, []);

  const hasRequestedOriginRef: RefObject<boolean> = useRef<boolean>(false);
  const isOriginReady: boolean = originState.status === OriginStatus.READY;
  useEffect(() => {
    if (isOriginReady || hasRequestedOriginRef.current) {
      return;
    }
    hasRequestedOriginRef.current = true;
    void requestOrigin();
  }, [isOriginReady, requestOrigin]);

  return { originState, requestOrigin };
}
