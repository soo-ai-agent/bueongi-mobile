import { StyleSheet } from "react-native";
import { colors, font, fontSize, radius, getSpacing } from "../../common/lib/theme";

export const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  scrollContent: {
    flexGrow: 1,
    alignItems: "center",
    paddingHorizontal: getSpacing(5),
    paddingTop: getSpacing(6),
    paddingBottom: getSpacing(6),
    gap: getSpacing(7),
  },
  owlBadge: {
    width: 232,
    height: 232,
    backgroundColor: colors.backgroundRaised,
    borderRadius: radius.full,
    alignItems: "center",
    justifyContent: "center",
  },
  owl: { width: 200, height: 200 },
  texts: { alignItems: "center", gap: getSpacing(2) },
  title: { color: colors.text, fontSize: 28, lineHeight: 38, ...font.bold, textAlign: "center" },
  subtitle: { color: colors.textDim, ...font.regular, fontSize: fontSize.label, lineHeight: 24, textAlign: "center" },
  walkResult: {
    alignSelf: "stretch",
    flexDirection: "row",
    gap: getSpacing(2),
    paddingVertical: getSpacing(4),
    paddingHorizontal: getSpacing(2),
    backgroundColor: colors.backgroundRaised,
    borderRadius: radius.large,
  },
  resultItem: { flex: 1, alignItems: "center", gap: 2 },
  resultValue: { color: colors.text, fontSize: fontSize.subtitle, ...font.bold, fontVariant: ["tabular-nums"] },
  resultLabel: { color: colors.textDim, ...font.regular, fontSize: fontSize.small },
  adSlot: { alignSelf: "stretch" },
  footer: { paddingHorizontal: getSpacing(5), paddingBottom: getSpacing(6), paddingTop: getSpacing(2) },
});
