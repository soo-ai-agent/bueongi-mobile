import { StyleSheet } from "react-native";
import { colors, spacing } from "../../common/lib/theme";

const MAP_HEADER_HEIGHT: number = 56;
export const MAP_HEADER_BOTTOM: number = spacing(4) + MAP_HEADER_HEIGHT + spacing(3);
export const MARKER_CARD_GAP: number = spacing(3);

export const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.mapBase },
  map: { ...StyleSheet.absoluteFillObject },
  sheet: { maxHeight: "62%" },
});
