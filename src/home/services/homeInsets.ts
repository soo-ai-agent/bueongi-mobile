import { radius, getSpacing } from "../../common/lib/theme";

export interface HomeInsets {
  dockBottom: number;
  mapBottom: number;
  locationControlsBottom: number;
  markerCardBottom: number;
}

const SHEET_CORNER_OVERLAP: number = radius.extraLarge;

export function getHomeInsets(safeAreaBottom: number, dockHeight: number): HomeInsets {
  const dockHeightWithoutCorner: number = Math.max(0, dockHeight - SHEET_CORNER_OVERLAP);
  const mapBottom: number = safeAreaBottom + dockHeightWithoutCorner;
  const locationControlsBottom: number = SHEET_CORNER_OVERLAP + getSpacing(3);

  return {
    dockBottom: safeAreaBottom,
    mapBottom,
    locationControlsBottom,
    markerCardBottom: SHEET_CORNER_OVERLAP
  };
}
