import { StyleSheet, type StyleProp, type ViewStyle } from "react-native";
import { colors, getSpacing } from "../../common/lib/theme";
import { mapSheetStyles } from "../components/MapChrome.styles";

const MAP_HEADER_HEIGHT: number = 56;
export const MAP_HEADER_BOTTOM: number = getSpacing(4) + MAP_HEADER_HEIGHT + getSpacing(3);
export const MARKER_CARD_GAP: number = getSpacing(3);

export const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.mapBase },
  map: { ...StyleSheet.absoluteFillObject },
  sheet: { maxHeight: "62%", paddingTop: getSpacing(3) },
});

export const SHEET_STYLE: StyleProp<ViewStyle> = [mapSheetStyles.sheet, styles.sheet];
