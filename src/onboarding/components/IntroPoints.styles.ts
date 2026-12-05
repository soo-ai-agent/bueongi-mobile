import { StyleSheet } from "react-native";
import { colors, radius, spacing } from "../../common/lib/theme";

export const styles = StyleSheet.create({
  pointsWrap: {
    marginTop: spacing(5), width: "100%", maxWidth: 340, gap: spacing(3)
  },
  pointCard: {
    flexDirection: "row", alignItems: "flex-start", gap: spacing(3), borderRadius: radius.md,
    backgroundColor: colors.panel, borderWidth: 1, borderColor: colors.panelSoft,
    paddingHorizontal: spacing(4), paddingVertical: spacing(3)
  },
  pointIconWrap: {
    marginTop: 2, padding: spacing(2), borderRadius: radius.full, backgroundColor: colors.bgElevated
  },
  pointEmoji: { fontSize: 18 },
  pointTextWrap: { flex: 1 },
  pointTitle: {
    color: colors.text, fontWeight: "700", fontSize: 14, marginBottom: 4
  },
  pointText: { color: colors.textSoft, fontSize: 14, lineHeight: 20 },
});
