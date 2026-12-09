import { useRef, useState } from "react";
import type { RefObject } from "react";
import type { LatLng } from "../../common/types/types";
import { isNearDestination } from "../services/routeProgress";

const ARRIVAL_CONFIRM_SAMPLES: number = 2;

export interface NearDestination {
  isNear: boolean;
  countLocation: (current: LatLng) => void;
}

/**
 * 목적지 근처 위치가 연속 2번 들어오면 가까이 왔다고 봅니다.
 *
 * @param destination 목적지 위치
 * @returns 근접 여부와 받은 위치를 세는 함수
 */
export function useNearDestination(destination: LatLng): NearDestination {
  const [isNear, setIsNear] = useState<boolean>(false);
  const nearbySampleCountRef: RefObject<number> = useRef<number>(0);

  const countLocation = (current: LatLng): void => {
    if (!isNearDestination(current, destination)) {
      nearbySampleCountRef.current = 0;
      setIsNear(false);
      return;
    }
    nearbySampleCountRef.current += 1;
    if (nearbySampleCountRef.current >= ARRIVAL_CONFIRM_SAMPLES) {
      setIsNear(true);
    }
  };

  return { isNear, countLocation };
}
