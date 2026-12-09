import { radius, getSpacing } from "../../common/lib/theme";

export interface HomeInsets {
  bottomBoxInset: number;
  mapBottom: number;
  locationControlsBottom: number;
  markerCardBottom: number;
}

const SHEET_CORNER_HEIGHT: number = radius.extraLarge;

export function getHomeInsets(safeAreaBottom: number, bottomBoxHeight: number): HomeInsets {
  const bottomBoxHeightWithoutCorner: number = Math.max(0, bottomBoxHeight - SHEET_CORNER_HEIGHT);
  const mapBottom: number = safeAreaBottom + bottomBoxHeightWithoutCorner;
  const locationControlsBottom: number = SHEET_CORNER_HEIGHT + getSpacing(3);

  return {
    bottomBoxInset: safeAreaBottom,
    mapBottom,
    locationControlsBottom,
    markerCardBottom: SHEET_CORNER_HEIGHT
  };
}
