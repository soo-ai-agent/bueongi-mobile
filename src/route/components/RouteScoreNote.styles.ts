import { StyleSheet } from "react-native";
import { colors, fontSize, PRESSED_OPACITY, radius, spacing } from "../../common/lib/theme";

export const NOTE_ICON_SIZE: number = 16;

export const styles = StyleSheet.create({
  note: {
    paddingHorizontal: spacing(3), paddingVertical: spacing(2), backgroundColor: colors.panel,
    borderRadius: radius.sm, gap: spacing(2)
  },
  toggleRow: { minHeight: 28, flexDirection: "row", alignItems: "center", gap: spacing(2) },
  toggleText: { flex: 1, color: colors.textSoft, fontSize: fontSize.small },
  bullets: { gap: spacing(2), paddingBottom: spacing(1) },
  bullet: { flexDirection: "row", gap: spacing(2) },
  bulletDot: { color: colors.textMuted, fontSize: fontSize.caption, lineHeight: 18 },
  bulletText: { flex: 1, color: colors.textDim, fontSize: fontSize.caption, lineHeight: 18 },
  pressed: { opacity: PRESSED_OPACITY },
});
