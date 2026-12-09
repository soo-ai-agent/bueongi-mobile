import { StyleSheet, type StyleProp, type ViewStyle } from "react-native";
import { getStyleWhen } from "../../common/lib/styleWhen";
import { colors, radius } from "../../common/lib/theme";

const DOT_SIZE: number = 6;
const ACTIVE_DOT_WIDTH: number = 20;

export const styles = StyleSheet.create({
  dots: { flexDirection: "row", gap: DOT_SIZE },
  dot: { height: DOT_SIZE, width: DOT_SIZE, borderRadius: radius.full, backgroundColor: colors.border },
  dotActive: { width: ACTIVE_DOT_WIDTH, backgroundColor: colors.primary },
});

export function getDotStyle(isCurrent: boolean): StyleProp<ViewStyle> {
  return [styles.dot, getStyleWhen(isCurrent, styles.dotActive)];
}
