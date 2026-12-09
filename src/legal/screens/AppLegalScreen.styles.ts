import { StyleSheet } from "react-native";
import { colors, font, fontSize, radius, getSpacing } from "../../common/lib/theme";

export const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  scrollContent: {
    paddingHorizontal: getSpacing(5),
    paddingTop: getSpacing(2),
    paddingBottom: getSpacing(6),
    gap: getSpacing(3),
  },
  card: {
    backgroundColor: colors.backgroundRaised,
    borderRadius: radius.large,
    padding: getSpacing(5),
    gap: getSpacing(2),
  },
  sectionTitle: { color: colors.text, fontSize: fontSize.label, ...font.bold },
  body: { color: colors.textDim, ...font.regular, fontSize: 14, lineHeight: 21 },
  itemRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: getSpacing(3),
    paddingVertical: getSpacing(2),
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  itemName: { color: colors.text, ...font.regular, fontSize: fontSize.small, flexShrink: 1 },
  itemLicense: { color: colors.textDim, ...font.regular, fontSize: fontSize.small },
});
