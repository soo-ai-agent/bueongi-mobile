import { useCallback, useEffect, useRef } from "react";
import { ArrivalConfirmMessages } from "../enums/navigation";
import { notify } from "../../common/lib/notify";
import type { LatLng } from "../../common/types/types";
import { metersBetween } from "../../common/utils/geo";

// 서버의 도착 추정 반경(backend SharePolicy.ARRIVAL_RADIUS_METERS)과 같은 값 — 바꾸면 서버도 같이 바꾼다.
const ARRIVAL_METERS: number = 30;
const ARRIVAL_CONFIRM_SAMPLES: number = 2;

interface ArrivalDetectionParams {
  livePosition: LatLng;
  destination: LatLng;
  onArrived: () => void;
}

export interface ArrivalDetectionState {
  confirmArrived: () => void;
}

export function useArrivalDetection({
  livePosition, destination, onArrived
}: ArrivalDetectionParams): ArrivalDetectionState {
  const hasArrivedRef = useRef(false);
  const nearbySampleCountRef = useRef(0);

  const handleArrived = useCallback((): void => {
    if (hasArrivedRef.current) {
      return;
    }
    hasArrivedRef.current = true;
    onArrived();
  }, [onArrived]);
  // 도착 판정은 렌더가 아니라 GPS 신호 횟수를 세야 해서, 아래 효과가 handleArrived 변경으로 다시 돌지 않게 ref 로 둔다.
  const handleArrivedRef = useRef(handleArrived);
  handleArrivedRef.current = handleArrived;

  const confirmArrived = useCallback((): void => {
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
      handleArrivedRef.current();
    }
  }, [livePosition, destination]);

  return { confirmArrived };
}
