import { StyleSheet } from "react-native";
import { colors, fontSize, radius, spacing } from "../../common/lib/theme";

export const styles = StyleSheet.create({
  reserved: { minHeight: 74 },
  cardInsideAdView: {
    backgroundColor: colors.sheet, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border,
    padding: spacing(3), flexDirection: "row", alignItems: "center", gap: spacing(3)
  },
  icon: { width: 48, height: 48, borderRadius: radius.sm },
  textCol: { flex: 1, minWidth: 0, gap: 2 },
  headlineRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  badge: {
    color: colors.bg, backgroundColor: colors.text, fontSize: fontSize.tiny, fontWeight: "700",
    paddingHorizontal: 6, paddingVertical: 1, borderRadius: 4, overflow: "hidden"
  },
  headline: { flexShrink: 1, color: colors.text, fontSize: fontSize.body, fontWeight: "700" },
  body: { color: colors.textDim, fontSize: fontSize.small },
  cta: {
    height: 40, paddingHorizontal: 14, borderWidth: 1, borderColor: colors.outline, borderRadius: radius.sm,
    alignItems: "center", justifyContent: "center"
  },
  ctaText: { color: colors.text, fontSize: 14, fontWeight: "600" },
});
