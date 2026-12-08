import { StyleSheet } from "react-native";
import { colors, font, fontSize, radius, spacing } from "../../common/lib/theme";

export const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  scrollContent: {
    flexGrow: 1,
    alignItems: "center",
    paddingHorizontal: spacing(5),
    paddingTop: spacing(6),
    paddingBottom: spacing(6),
    gap: spacing(7),
  },
  owlBadge: {
    width: 232,
    height: 232,
    backgroundColor: colors.bgElevated,
    borderRadius: radius.full,
    alignItems: "center",
    justifyContent: "center",
  },
  owl: { width: 200, height: 200 },
  texts: { alignItems: "center", gap: spacing(2) },
  title: { color: colors.text, fontSize: 28, lineHeight: 38, ...font.bold, textAlign: "center" },
  subtitle: { color: colors.textDim, ...font.regular, fontSize: fontSize.label, lineHeight: 24, textAlign: "center" },
  stats: {
    alignSelf: "stretch",
    flexDirection: "row",
    gap: spacing(2),
    paddingVertical: spacing(4),
    paddingHorizontal: spacing(2),
    backgroundColor: colors.bgElevated,
    borderRadius: radius.lg,
  },
  stat: { flex: 1, alignItems: "center", gap: 2 },
  statValue: { color: colors.text, fontSize: fontSize.subtitle, ...font.bold, fontVariant: ["tabular-nums"] },
  statLabel: { color: colors.textDim, ...font.regular, fontSize: fontSize.small },
  adSlot: { alignSelf: "stretch" },
  footer: { paddingHorizontal: spacing(5), paddingBottom: spacing(6), paddingTop: spacing(2) },
});
