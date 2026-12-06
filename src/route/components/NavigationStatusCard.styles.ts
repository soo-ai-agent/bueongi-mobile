import { StyleSheet } from "react-native";
import { colors, fontSize, PRESSED_OPACITY, radius, spacing, TOUCH_TARGET } from "../../common/lib/theme";

export const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.bgElevated, borderRadius: radius.lg, shadowColor: colors.shadow, shadowOpacity: 0.5,
    shadowRadius: 24, shadowOffset: { width: 0, height: 8 }, elevation: 8, paddingVertical: 14,
    paddingHorizontal: spacing(4), gap: 10
  },
  row: { flexDirection: "row", alignItems: "center", gap: spacing(3) },
  owl: { width: 52, height: 52 },
  spinner: { width: TOUCH_TARGET, height: TOUCH_TARGET },
  weakIcon: {
    width: TOUCH_TARGET, height: TOUCH_TARGET, borderRadius: radius.full, backgroundColor: colors.amberTint,
    alignItems: "center", justifyContent: "center"
  },
  texts: { flex: 1, minWidth: 0 },
  caption: { color: colors.primary, fontSize: fontSize.note, fontWeight: "700" },
  headline: {
    color: colors.text, fontSize: fontSize.headline, lineHeight: 31, fontWeight: "700",
    fontVariant: ["tabular-nums"]
  },
  warningCaption: { color: colors.amberLight, fontSize: fontSize.note, fontWeight: "700" },
  warningHeadline: { color: colors.text, fontSize: fontSize.button, lineHeight: 24, fontWeight: "600" },
  emergencyButton: {
    width: 52, height: 52, borderRadius: 14, borderWidth: 1.5, borderColor: colors.dangerBorder,
    alignItems: "center", justifyContent: "center"
  },
  emergencyNumber: { color: colors.dangerText, fontSize: fontSize.label, lineHeight: 18, fontWeight: "800" },
  emergencyReport: { color: colors.dangerText, fontSize: fontSize.tiny, lineHeight: 13, fontWeight: "600" },
  divider: { height: 1, backgroundColor: colors.border },
  meta: { color: colors.textDim, fontSize: fontSize.note, fontVariant: ["tabular-nums"] },
  pressed: { opacity: PRESSED_OPACITY },
});
