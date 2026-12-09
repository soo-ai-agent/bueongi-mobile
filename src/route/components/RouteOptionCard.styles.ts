import { StyleSheet, type ViewStyle } from "react-native";
import { colors, font, fontSize, radius, getSpacing } from "../../common/lib/theme";

const card: ViewStyle = {
  borderRadius: radius.medium,
  borderWidth: 2,
  paddingHorizontal: getSpacing(4),
  paddingVertical: 14,
  gap: 6,
};

export const styles = StyleSheet.create({
  card: { ...card, backgroundColor: colors.panelInner, borderColor: colors.panelInner },
  cardActive: { ...card, backgroundColor: colors.panelPicked, borderColor: colors.primary },
  header: { flexDirection: "row", alignItems: "center", gap: getSpacing(2) },
  name: { flexShrink: 1, color: colors.text, fontSize: fontSize.button, ...font.bold },
  recommended: {
    backgroundColor: colors.primary,
    borderRadius: radius.full,
    paddingHorizontal: getSpacing(2),
    paddingVertical: 2,
  },
  recommendedText: { color: colors.onPrimaryText, fontSize: fontSize.caption, ...font.bold },
  distance: {
    marginLeft: "auto",
    color: colors.textDim,
    ...font.regular,
    fontSize: fontSize.small,
    fontVariant: ["tabular-nums"],
  },
  time: { color: colors.text, fontSize: fontSize.title, lineHeight: 26, ...font.bold, fontVariant: ["tabular-nums"] },
  timeUnit: { fontSize: fontSize.body, ...font.semibold },
  spotRow: { flexDirection: "row", justifyContent: "space-between" },
});

export function getCardStyle(isActive: boolean): ViewStyle {
  if (isActive) {
    return styles.cardActive;
  }
  return styles.card;
}
