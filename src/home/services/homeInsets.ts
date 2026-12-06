import { spacing, TAB_BAR_HEIGHT } from "../../common/lib/theme";

export interface HomeInsets {
  adBottom: number;
  locationControlsBottom: number;
}

export function homeInsetsOf(safeAreaBottom: number, adHeight: number): HomeInsets {
  const adBottom: number = safeAreaBottom + TAB_BAR_HEIGHT;

  return { adBottom, locationControlsBottom: adBottom + adHeight + spacing(3) };
}
