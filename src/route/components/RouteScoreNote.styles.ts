import { StyleSheet } from "react-native";
import { fontSize, colors, radius, spacing } from "../../common/lib/theme";

export const styles = StyleSheet.create({
  note: {
    marginTop: spacing(2), paddingHorizontal: spacing(4), paddingVertical: spacing(3),
    backgroundColor: colors.bgElevated, borderWidth: 1, borderColor: colors.panelSoft,
    borderRadius: radius.md, gap: spacing(2)
  },
  toggleRow: { flexDirection: "row", alignItems: "center", gap: spacing(1) },
  toggleText: { color: colors.blue, fontSize: fontSize.caption, fontWeight: "700" },
  toggleChevron: { color: colors.blue, fontSize: 9 },
  bullets: { gap: spacing(2), marginTop: spacing(1) },
  bullet: { flexDirection: "row", gap: spacing(2) },
  bulletDot: { color: colors.textMuted, fontSize: fontSize.caption, lineHeight: 18 },
  bulletText: { flex: 1, color: colors.textDim, fontSize: fontSize.caption, lineHeight: 18 },
  pressed: { opacity: 0.7 },
});
