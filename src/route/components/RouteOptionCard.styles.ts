import { StyleSheet, type ViewStyle } from "react-native";
import { colors, fontSize, radius, spacing } from "../../common/lib/theme";

const card: ViewStyle = {
  borderRadius: radius.md, borderWidth: 2, paddingHorizontal: spacing(4), paddingVertical: 14, gap: 6
};

export const styles = StyleSheet.create({
  card: { ...card, backgroundColor: colors.panelInner, borderColor: colors.panelInner },
  cardActive: { ...card, backgroundColor: colors.panel, borderColor: colors.primary },
  header: { flexDirection: "row", alignItems: "center", gap: spacing(2) },
  name: { flexShrink: 1, color: colors.text, fontSize: fontSize.button, fontWeight: "700" },
  recommended: {
    backgroundColor: colors.primary, borderRadius: radius.full, paddingHorizontal: spacing(2), paddingVertical: 2
  },
  recommendedText: { color: colors.primaryInk, fontSize: fontSize.caption, fontWeight: "700" },
  dist: { marginLeft: "auto", color: colors.textDim, fontSize: fontSize.small, fontVariant: ["tabular-nums"] },
  time: {
    color: colors.text, fontSize: fontSize.title, lineHeight: 26, fontWeight: "700", fontVariant: ["tabular-nums"]
  },
  spotRow: { flexDirection: "row", justifyContent: "space-between" },
  scoreLabel: { color: colors.textDim, fontSize: fontSize.small },
  scoreValue: { color: colors.primary, fontWeight: "700" },
  tagRow: { flexDirection: "row", flexWrap: "wrap", gap: spacing(2) },
  tag: {
    backgroundColor: colors.sheet, borderRadius: radius.full, paddingHorizontal: spacing(2), paddingVertical: 2
  },
  tagText: { color: colors.textSoft, fontSize: fontSize.caption, fontWeight: "600" },
});
