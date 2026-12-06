import { useCallback, useEffect, useRef } from "react";
import type { RefObject } from "react";
import { ArrivalConfirmMessages } from "../enums/navigation";
import { notify } from "../../common/lib/notify";
import type { LatLng } from "../../common/types/types";
import type { EndOnce } from "./useEndOnce";
import { isNearDestination } from "../services/routeProgress";

const ARRIVAL_CONFIRM_SAMPLES: number = 2;

interface ArrivalDetectionParams {
  livePosition: LatLng;
  fixCount: number;
  destination: LatLng;
  endOnce: EndOnce;
  onArrived: () => void;
}

export interface ArrivalDetection {
  confirmArrived: () => void;
}

export function useArrivalDetection({
  livePosition, fixCount, destination, endOnce, onArrived
}: ArrivalDetectionParams): ArrivalDetection {
  const nearbySampleCountRef: RefObject<number> = useRef<number>(0);
  const countedFixRef: RefObject<number> = useRef<number>(0);
  const onArrivedRef: RefObject<() => void> = useRef<() => void>(onArrived);
  onArrivedRef.current = onArrived;

  const handleArrived: () => void = useCallback((): void => {
    endOnce(() => onArrivedRef.current());
  }, [endOnce]);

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
    if (countedFixRef.current === fixCount) {
      return;
    }
    countedFixRef.current = fixCount;
    if (!isNearDestination(livePosition, destination)) {
      nearbySampleCountRef.current = 0;
      return;
    }
    nearbySampleCountRef.current += 1;
    if (nearbySampleCountRef.current >= ARRIVAL_CONFIRM_SAMPLES) {
      handleArrived();
    }
  }, [fixCount, livePosition, destination, handleArrived]);

  return { confirmArrived };
}
