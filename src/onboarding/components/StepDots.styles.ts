import { StyleSheet } from "react-native";
import { colors, radius } from "../../common/lib/theme";

const DOT_SIZE: number = 6;
const ACTIVE_DOT_WIDTH: number = 20;

const dot = { height: DOT_SIZE, width: DOT_SIZE, borderRadius: radius.full, backgroundColor: colors.border };

export const styles = StyleSheet.create({
  dots: { flexDirection: "row", gap: DOT_SIZE },
  dot,
  dotActive: { ...dot, width: ACTIVE_DOT_WIDTH, backgroundColor: colors.primary },
});
