import { StyleSheet } from "react-native";
import { fontSize, colors, radius, spacing } from "../../common/lib/theme";

export const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.bgElevated, borderWidth: 1, borderColor: colors.panelSoft,
    borderRadius: radius.lg, padding: spacing(4), gap: spacing(3)
  },
  header: {
    flexDirection: "row", alignItems: "center", justifyContent: "space-between"
  },
  title: { color: colors.text, fontSize: fontSize.body, fontWeight: "800" },
  total: { color: colors.textDim, fontSize: fontSize.small },
  grid: { flexDirection: "row", gap: spacing(2) },
  cell: {
    flex: 1, backgroundColor: colors.surfaceTint, borderWidth: 1, borderColor: colors.panelSoft,
    borderRadius: radius.md, paddingVertical: spacing(3), alignItems: "center", gap: 2
  },
  count: { color: colors.text, fontSize: fontSize.heading, fontWeight: "800" },
  label: { color: colors.textDim, fontSize: fontSize.caption, fontWeight: "600" },
  note: { color: colors.textDim, fontSize: fontSize.caption, lineHeight: 18 },
  overlap: { color: colors.textSoft, fontSize: fontSize.caption, lineHeight: 18 },
  source: {
    color: colors.textMuted, fontSize: fontSize.caption, lineHeight: 16, borderTopWidth: 1,
    borderTopColor: colors.panelSoft, paddingTop: spacing(2)
  },
});
