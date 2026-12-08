import { useCallback, useEffect, useRef, useState } from "react";
import type { RefObject } from "react";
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
  isNear: boolean;
  arrive: () => void;
}

export function useArrivalDetection({
  livePosition, fixCount, destination, endOnce, onArrived
}: ArrivalDetectionParams): ArrivalDetection {
  const [isNear, setIsNear] = useState<boolean>(false);
  const nearbySampleCountRef: RefObject<number> = useRef<number>(0);
  const countedFixRef: RefObject<number> = useRef<number>(0);
  const onArrivedRef: RefObject<() => void> = useRef<() => void>(onArrived);

  useEffect(() => {
    onArrivedRef.current = onArrived;
  }, [onArrived]);

  const arrive: () => void = useCallback((): void => {
    endOnce(() => onArrivedRef.current());
  }, [endOnce]);

  useEffect(() => {
    if (countedFixRef.current === fixCount) {
      return;
    }
    countedFixRef.current = fixCount;
    if (!isNearDestination(livePosition, destination)) {
      nearbySampleCountRef.current = 0;
      setIsNear(false);
      return;
    }
    nearbySampleCountRef.current += 1;
    if (nearbySampleCountRef.current >= ARRIVAL_CONFIRM_SAMPLES) {
      setIsNear(true);
    }
  }, [fixCount, livePosition, destination]);

  return { isNear, arrive };
}
