import { useCallback, useEffect, useRef } from "react";
import type { RefObject } from "react";
import { ArrivalConfirmMessages } from "../enums/navigation";
import { notify } from "../../common/lib/notify";
import type { LatLng } from "../../common/types/types";
import { isNearDestination } from "../services/routeProgress";

const ARRIVAL_CONFIRM_SAMPLES: number = 2;

interface ArrivalDetectionParams {
  livePosition: LatLng;
  destination: LatLng;
  endShareSession: () => void;
  onArrived: () => void;
}

export interface ArrivalDetection {
  confirmArrived: () => void;
}

export function useArrivalDetection({
  livePosition, destination, endShareSession, onArrived
}: ArrivalDetectionParams): ArrivalDetection {
  const hasArrivedRef: RefObject<boolean> = useRef<boolean>(false);
  const nearbySampleCountRef: RefObject<number> = useRef<number>(0);
  const onArrivedRef: RefObject<() => void> = useRef<() => void>(onArrived);
  onArrivedRef.current = onArrived;
  const endShareSessionRef: RefObject<() => void> = useRef<() => void>(endShareSession);
  endShareSessionRef.current = endShareSession;

  const handleArrived: () => void = useCallback((): void => {
    if (hasArrivedRef.current) {
      return;
    }
    hasArrivedRef.current = true;
    endShareSessionRef.current();
    onArrivedRef.current();
  }, []);

  const confirmArrived: () => void = useCallback((): void => {
    void notify.confirm({
      title: ArrivalConfirmMessages.TITLE,
      body: ArrivalConfirmMessages.BODY,
      confirmText: ArrivalConfirmMessages.CONFIRM,
      cancelText: ArrivalConfirmMessages.CANCEL,
      isDestructive: false,
    }).then((isConfirmed) => {
      if (isConfirmed) {
        handleArrived();
      }
    });
  }, [handleArrived]);

  useEffect(() => {
    if (hasArrivedRef.current) {
      return;
    }
    if (!isNearDestination(livePosition, destination)) {
      nearbySampleCountRef.current = 0;
      return;
    }
    nearbySampleCountRef.current += 1;
    if (nearbySampleCountRef.current >= ARRIVAL_CONFIRM_SAMPLES) {
      handleArrived();
    }
  }, [livePosition, destination, handleArrived]);

  return { confirmArrived };
}
