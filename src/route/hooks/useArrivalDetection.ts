import { useCallback, useEffect, useRef } from "react";
import { ArrivalConfirmMessages } from "../enums/navigation";
import { notify } from "../../common/lib/notify";
import type { LatLng } from "../../common/types/types";
import { metersBetween } from "../../common/utils/geo";

const ARRIVAL_METERS = 30;
const ARRIVAL_CONFIRM_SAMPLES = 2;

interface ArrivalDetectionParams {
  livePosition: LatLng;
  destination: LatLng;
  onArrived: () => void;
}

export function useArrivalDetection({ livePosition, destination, onArrived }: ArrivalDetectionParams) {
  const hasArrivedRef = useRef(false);
  const nearbySampleCountRef = useRef(0);
  const onArrivedRef = useRef(onArrived);
  onArrivedRef.current = onArrived;

  const handleArrived = useCallback(() => {
    if (hasArrivedRef.current) {
      return;
    }
    hasArrivedRef.current = true;
    onArrivedRef.current();
  }, []);

  const confirmArrived = useCallback(() => {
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
