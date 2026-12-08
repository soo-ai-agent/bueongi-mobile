import { useState } from "react";
import type { LayoutChangeEvent } from "react-native";

export interface SheetInset {
  sheetHeight: number;
  saveSheetHeight: (event: LayoutChangeEvent) => void;
}

/**
 * 바텀 시트의 높이를 재서 갖고 있습니다.
 *
 * @returns 시트 높이와 레이아웃 측정 핸들러
 */
export function useSheetInset(): SheetInset {
  const [sheetHeight, setSheetHeight] = useState<number>(0);

  const saveSheetHeight = (event: LayoutChangeEvent): void => {
    const height: number = Math.round(event.nativeEvent.layout.height);
    setSheetHeight(height);
  };

  return { sheetHeight, saveSheetHeight };
}
