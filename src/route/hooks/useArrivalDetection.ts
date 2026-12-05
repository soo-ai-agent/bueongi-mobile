import { useCallback, useEffect, useRef } from "react";
import type { RefObject } from "react";
import { ArrivalConfirmMessages } from "../enums/navigation";
import { notify } from "../../common/lib/notify";
import type { LatLng } from "../../common/types/types";
import { metersBetween } from "../../common/utils/geo";

const ARRIVAL_METERS: number = 30;
const ARRIVAL_CONFIRM_SAMPLES: number = 2;

interface ArrivalDetectionParams {
  livePosition: LatLng;
  destination: LatLng;
  onArrived: () => void;
}

export interface ArrivalDetection {
  confirmArrived: () => void;
}

export function useArrivalDetection({
  livePosition, destination, onArrived
}: ArrivalDetectionParams): ArrivalDetection {
  const hasArrivedRef: RefObject<boolean> = useRef<boolean>(false);
  const nearbySampleCountRef: RefObject<number> = useRef<number>(0);
  const onArrivedRef: RefObject<() => void> = useRef<() => void>(onArrived);
  onArrivedRef.current = onArrived;

  const handleArrived: () => void = useCallback((): void => {
    if (hasArrivedRef.current) {
      return;
    }
    hasArrivedRef.current = true;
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
    if (metersBetween(livePosition, destination) > ARRIVAL_METERS) {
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
