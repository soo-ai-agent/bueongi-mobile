import { useState } from "react";

export interface MarkerCard {
  height: number;
  isOpen: boolean;
  changeHeight: (height: number) => void;
}

/**
 * 지도 마커 카드의 높이를 갖고 있습니다.
 *
 * @returns 카드 높이, 열림 여부와 높이 변경 함수
 */
export function useMarkerCard(): MarkerCard {
  const [height, setHeight] = useState<number>(0);

  return { height, isOpen: height > 0, changeHeight: setHeight };
}
