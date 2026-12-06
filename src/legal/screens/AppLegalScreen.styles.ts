import { StyleSheet } from "react-native";
import { colors, radius, spacing } from "../../common/lib/theme";

export const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  scrollContent: { padding: spacing(4), paddingBottom: spacing(10), gap: spacing(3) },
  headerRow: { flexDirection: "row", alignItems: "center", gap: spacing(2), marginBottom: spacing(1) },
  backButton: { width: 40, height: 40, alignItems: "center", justifyContent: "center" },
  back: { color: colors.textDim, fontSize: 28 },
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
