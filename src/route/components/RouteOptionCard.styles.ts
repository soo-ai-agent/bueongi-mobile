import { StyleSheet } from "react-native";
import { fontSize, colors, radius, spacing } from "../../common/lib/theme";

export const styles = StyleSheet.create({
  optionCard: {
    backgroundColor: colors.panel, borderWidth: 1, borderColor: colors.panelSoft,
    borderRadius: radius.lg, padding: spacing(4), gap: spacing(2)
  },
  optionCardActive: { borderColor: colors.primary, backgroundColor: colors.primaryDeep },
  optionHeader: {
    flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: spacing(3)
  },
  optionTitleWrap: { flex: 1, minWidth: 0 },
  optionName: { color: colors.text, fontSize: fontSize.heading, fontWeight: "700" },
  optionNameActive: { color: colors.primaryLight },
  optionMeta: { color: colors.textDim, fontSize: fontSize.small, marginTop: 2 },
  detailButton: {
    backgroundColor: colors.primary, borderRadius: radius.md, paddingHorizontal: spacing(4),
    paddingVertical: spacing(3), minHeight: 48, justifyContent: "center"
  },
  detailButtonText: {
    color: colors.primaryInk, fontSize: fontSize.small, fontWeight: "800"
  },
  scoreLine: { marginTop: spacing(1) },
  scoreLabel: { color: colors.textDim, fontSize: fontSize.small },
  scoreValue: { color: colors.primary, fontSize: fontSize.body, fontWeight: "800" },
  tagRow: {
    flexDirection: "row", flexWrap: "wrap", gap: spacing(2), marginTop: spacing(1)
  },
  tag: {
    backgroundColor: colors.bgElevated, borderRadius: radius.sm, paddingHorizontal: spacing(2),
    paddingVertical: 4
  },
  tagText: { color: colors.textSoft, fontSize: fontSize.caption, fontWeight: "600" },
  safetySpotRow: {
    flexDirection: "row", flexWrap: "wrap", gap: spacing(2), marginTop: spacing(1)
  },
  safetySpotChip: {
    backgroundColor: colors.surfaceTint, borderRadius: radius.sm, paddingHorizontal: spacing(2),
    paddingVertical: 4
  },
  safetySpotChipText: { color: colors.textLight, fontSize: fontSize.caption, fontWeight: "600" },
  pressed: { opacity: 0.85 },
});
