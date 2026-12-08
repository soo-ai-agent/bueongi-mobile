import { radius, spacing } from "../../common/lib/theme";

export interface HomeInsets {
  dockBottom: number;
  mapBottom: number;
  locationControlsBottom: number;
  markerCardBottom: number;
}

const SHEET_CORNER_OVERLAP: number = radius.xl;

export function homeInsetsOf(safeAreaBottom: number, dockHeight: number): HomeInsets {
  const dockHeightWithoutCorner: number = Math.max(0, dockHeight - SHEET_CORNER_OVERLAP);
  const mapBottom: number = safeAreaBottom + dockHeightWithoutCorner;
  const locationControlsBottom: number = SHEET_CORNER_OVERLAP + spacing(3);

  return {
    dockBottom: safeAreaBottom,
    mapBottom,
    locationControlsBottom,
    markerCardBottom: SHEET_CORNER_OVERLAP
  };
}
