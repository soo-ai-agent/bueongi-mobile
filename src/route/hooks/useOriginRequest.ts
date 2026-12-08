import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { RefObject } from "react";
import type { CarriedOrigin, LatLng } from "../../common/types/types";
import { LocationResultMessages } from "../../common/enums/messages";
import { OriginSource } from "../../common/enums/route";
import { getOriginErrorMessage } from "../../common/lib/location";
import { getFreshLocation } from "../../common/lib/locationMeasure";
import { OriginStatus } from "../enums/origin";
import { pickOriginState } from "../lib/origin";
import type { OriginState } from "../types/origin";

export interface OriginRequest {
  originState: OriginState;
  requestOrigin: () => Promise<void>;
}

function getOriginFailureMessage(error: unknown): string {
  if (error instanceof Error) {
    return getOriginErrorMessage(error);
  }
  return LocationResultMessages.ORIGIN_RETRY_LATER;
}

/**
 * 넘겨받은 출발지가 없으면 현재 위치를 출발지로 요청합니다.
 *
 * @param carriedOrigin 앞 화면에서 넘겨받은 출발지
 * @returns 출발지 상태와 다시 요청하는 함수
 */
export function useOriginRequest(carriedOrigin: CarriedOrigin): OriginRequest {
  const [gpsState, setGpsState] = useState<OriginState>({ status: OriginStatus.LOCATING });
  const originState: OriginState = useMemo<OriginState>(
    (): OriginState => pickOriginState(carriedOrigin, gpsState),
    [carriedOrigin, gpsState],
  );

  const requestOrigin: () => Promise<void> = useCallback(async (): Promise<void> => {
    setGpsState({ status: OriginStatus.LOCATING });
    try {
      const position: LatLng = await getFreshLocation();
      setGpsState({ status: OriginStatus.READY, origin: { source: OriginSource.GPS, position } });
    } catch (error) {
      const message: string = getOriginFailureMessage(error);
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
