import { StyleSheet } from "react-native";
import { colors, fontSize, radius, spacing } from "../../common/lib/theme";

export const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  scrollContent: {
    paddingHorizontal: spacing(5), paddingTop: spacing(2), paddingBottom: spacing(6), gap: spacing(3)
  },
  card: {
    backgroundColor: colors.bgElevated, borderRadius: radius.lg, padding: spacing(5), gap: spacing(2)
  },
  sectionTitle: { color: colors.text, fontSize: fontSize.label, fontWeight: "700" },
  body: { color: colors.textDim, fontSize: 14, lineHeight: 21 },
  itemRow: {
    flexDirection: "row", justifyContent: "space-between", gap: spacing(3), paddingVertical: spacing(2),
    borderTopWidth: 1, borderTopColor: colors.border
  },
  itemName: { color: colors.text, fontSize: fontSize.small, flexShrink: 1 },
  itemLicense: { color: colors.textDim, fontSize: fontSize.small },
});
