import { StyleSheet } from "react-native";
import { colors, fontSize, radius, spacing } from "../../common/lib/theme";

export const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  scrollContent: {
    flexGrow: 1, alignItems: "center", paddingHorizontal: spacing(5), paddingTop: spacing(12),
    paddingBottom: spacing(6), gap: spacing(7)
  },
  owlBadge: {
    width: 232, height: 232, backgroundColor: colors.bgElevated, borderRadius: radius.full, alignItems: "center",
    justifyContent: "center"
  },
  owl: { width: 176, height: 176 },
  texts: { alignItems: "center", gap: spacing(2) },
  title: { color: colors.text, fontSize: 28, lineHeight: 38, fontWeight: "700", textAlign: "center" },
  subtitle: { color: colors.textDim, fontSize: fontSize.label, lineHeight: 24, textAlign: "center" },
  adSlot: { alignSelf: "stretch" },
  footer: { paddingHorizontal: spacing(5), paddingBottom: spacing(6), paddingTop: spacing(2) },
});
