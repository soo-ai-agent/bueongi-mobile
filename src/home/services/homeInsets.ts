import { radius, spacing, TAB_BAR_HEIGHT } from "../../common/lib/theme";

export interface HomeInsets {
  dockBottom: number;
  mapBottom: number;
  locationControlsBottom: number;
}

const SHEET_CORNER_OVERLAP: number = radius.xl;

export function homeInsetsOf(safeAreaBottom: number, dockHeight: number): HomeInsets {
  const dockBottom: number = safeAreaBottom + TAB_BAR_HEIGHT;
  const mapBottom: number = dockBottom + Math.max(0, dockHeight - SHEET_CORNER_OVERLAP);

  return { dockBottom, mapBottom, locationControlsBottom: SHEET_CORNER_OVERLAP + spacing(3) };
}
