import { radius, spacing } from "../../common/lib/theme";

export interface HomeInsets {
  dockBottom: number;
  mapBottom: number;
  locationControlsBottom: number;
  markerCardBottom: number;
}

const SHEET_CORNER_OVERLAP: number = radius.xl;

export function homeInsetsOf(safeAreaBottom: number, dockHeight: number): HomeInsets {
  const mapBottom: number = safeAreaBottom + Math.max(0, dockHeight - SHEET_CORNER_OVERLAP);

  return {
    dockBottom: safeAreaBottom, mapBottom, locationControlsBottom: SHEET_CORNER_OVERLAP + spacing(3),
    markerCardBottom: SHEET_CORNER_OVERLAP
  };
}
