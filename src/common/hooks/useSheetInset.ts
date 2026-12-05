import { useState } from "react";
import type { LayoutChangeEvent } from "react-native";

export interface SheetInset {
  sheetHeight: number;
  measureSheet: (event: LayoutChangeEvent) => void;
}

export function useSheetInset(): SheetInset {
  const [sheetHeight, setSheetHeight] = useState<number>(0);

  const measureSheet = (event: LayoutChangeEvent): void => {
    setSheetHeight(Math.round(event.nativeEvent.layout.height));
  };

  return { sheetHeight, measureSheet };
}
