import { StyleSheet } from "react-native";
import { type Colors, radius, spacing } from "../../common/lib/theme";

export function createStyles(colors: Colors) {
  return StyleSheet.create({
    optionCard: {
      backgroundColor: colors.panel, borderWidth: 1, borderColor: colors.panelSoft,
      borderRadius: radius.lg, padding: spacing(4), gap: spacing(2)
    },
    optionCardActive: { borderColor: "rgba(96,165,250,0.5)" },
    optionHeader: {
      flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: spacing(3)
    },
    optionTitleWrap: { flex: 1, minWidth: 0 },
    optionName: { color: colors.text, fontSize: 18, fontWeight: "700" },
    optionNameActive: { color: colors.blue },
    optionMeta: { color: colors.textDim, fontSize: 14, marginTop: 2 },
    detailButton: {
      backgroundColor: colors.primary, borderRadius: radius.md, paddingHorizontal: spacing(4),
      paddingVertical: spacing(2)
    },
    detailButtonText: {
      color: colors.primaryInk, fontSize: 14, fontWeight: "800"
    },
    scoreLine: { marginTop: spacing(1) },
    scoreLabel: { color: colors.textDim, fontSize: 14 },
    scoreValue: { color: colors.primary, fontSize: 16, fontWeight: "800" },
    tagRow: {
      flexDirection: "row", flexWrap: "wrap", gap: spacing(2), marginTop: spacing(1)
    },
    tag: {
      backgroundColor: colors.bgElevated, borderRadius: radius.sm, paddingHorizontal: spacing(2),
      paddingVertical: 4
    },
    tagText: { color: colors.textSoft, fontSize: 12, fontWeight: "600" },
    safetySpotRow: {
      flexDirection: "row", flexWrap: "wrap", gap: spacing(2), marginTop: spacing(1)
    },
    safetySpotChip: {
      backgroundColor: "rgba(71,85,105,0.5)", borderRadius: radius.sm, paddingHorizontal: spacing(2),
      paddingVertical: 4
    },
    safetySpotChipText: { color: colors.textLight, fontSize: 11, fontWeight: "600" },
    pressed: { opacity: 0.85 },
  });
}
