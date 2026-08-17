import { useState } from "react";
import type { LayoutChangeEvent } from "react-native";

export interface SheetInset {
  /** 하단 시트 실측 높이(px) — 지도가 가려지는 만큼을 알아야 경로 전체를 그 위에 맞출 수 있다. */
  sheetHeight: number;
  measureSheet: (event: LayoutChangeEvent) => void;
}

/** 지도 위에 하단 시트를 얹는 화면이 공유하는 높이 측정 — 시트 내용이 달라져도 값이 따라간다. */
export function useSheetInset(): SheetInset {
  const [sheetHeight, setSheetHeight] = useState(0);

  const measureSheet = (event: LayoutChangeEvent): void => {
    setSheetHeight(Math.round(event.nativeEvent.layout.height));
  };

  return { sheetHeight, measureSheet };
}
