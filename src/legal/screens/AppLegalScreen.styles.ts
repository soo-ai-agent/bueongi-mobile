import { StyleSheet } from "react-native";
import { type Colors, radius, spacing } from "../../common/lib/theme";

export function createStyles(colors: Colors) {
  return StyleSheet.create({
    root: { flex: 1, backgroundColor: colors.bg },
    scrollContent: { padding: spacing(4), paddingBottom: spacing(10), gap: spacing(3) },
    headerRow: { flexDirection: "row", alignItems: "center", gap: spacing(2), marginBottom: spacing(1) },
    back: { color: colors.textDim, fontSize: 28, paddingHorizontal: spacing(1) },
    title: { color: colors.text, fontSize: 20, fontWeight: "800" },
    card: {
      backgroundColor: colors.bgElevated, borderRadius: radius.md, padding: spacing(4),
      gap: spacing(2)
    },
    sectionTitle: { color: colors.text, fontSize: 15, fontWeight: "700" },
    body: { color: colors.textDim, fontSize: 13, lineHeight: 20 },
    itemRow: { flexDirection: "row", justifyContent: "space-between", gap: spacing(2) },
    itemName: { color: colors.textDim, fontSize: 12, flexShrink: 1 },
    itemLicense: { color: colors.textMuted, fontSize: 12 },
  });
}
