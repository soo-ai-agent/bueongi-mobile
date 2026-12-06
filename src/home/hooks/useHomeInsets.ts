import type { LayoutChangeEvent } from "react-native";
import { useSafeAreaInsets, type EdgeInsets } from "react-native-safe-area-context";
import { TAB_BAR_HEIGHT } from "../../common/components/layout/BottomTabBar.styles";
import { useSheetInset, type SheetInset } from "../../common/hooks/useSheetInset";
import { spacing } from "../../common/lib/theme";

export interface HomeInsets {
  adBottom: number;
  locationControlsBottom: number;
  measureAd: (event: LayoutChangeEvent) => void;
}

export function useHomeInsets(): HomeInsets {
  const insets: EdgeInsets = useSafeAreaInsets();
  const { sheetHeight: adHeight, measureSheet: measureAd }: SheetInset = useSheetInset();
  const adBottom: number = insets.bottom + TAB_BAR_HEIGHT;

  return { adBottom, locationControlsBottom: adBottom + adHeight + spacing(3), measureAd };
}
