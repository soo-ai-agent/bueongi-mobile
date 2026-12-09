import { StyleSheet } from "react-native";
import { colors, font, fontSize, radius, getSpacing } from "../../common/lib/theme";

export const styles = StyleSheet.create({
  adSpace: { minHeight: 74 },
  cardInsideAdView: {
    backgroundColor: colors.sheet,
    borderRadius: radius.medium,
    borderWidth: 1,
    borderColor: colors.border,
    padding: getSpacing(3),
    flexDirection: "row",
    alignItems: "center",
    gap: getSpacing(3),
  },
  icon: { width: 48, height: 48, borderRadius: radius.small },
  textColumn: { flex: 1, minWidth: 0, gap: 2 },
  headlineRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  badge: {
    color: colors.background,
    backgroundColor: colors.text,
    fontSize: fontSize.tiny,
    ...font.bold,
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 4,
    overflow: "hidden",
  },
  headline: { flexShrink: 1, color: colors.text, fontSize: fontSize.body, ...font.bold },
  body: { color: colors.textDim, ...font.regular, fontSize: fontSize.small },
  adButton: {
    height: 40,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: colors.outline,
    borderRadius: radius.small,
    alignItems: "center",
    justifyContent: "center",
  },
  adButtonText: { color: colors.text, fontSize: 14, ...font.semibold },
});
