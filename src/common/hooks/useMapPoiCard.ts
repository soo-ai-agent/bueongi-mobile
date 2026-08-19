import { useState } from "react";

export interface MapPoiCard {
  height: number;
  /** 열려 있는 동안 화면은 지도 위 상단 컨트롤을 감춘다 — 팝업이 그 자리를 덮는다. */
  open: boolean;
  changeHeight: (height: number) => void;
}

export function useMapPoiCard(): MapPoiCard {
  const [height, setHeight] = useState(0);

  const changeHeight = (nextHeight: number): void => {
    setHeight(nextHeight);
  };

  return { height, open: height > 0, changeHeight };
}
