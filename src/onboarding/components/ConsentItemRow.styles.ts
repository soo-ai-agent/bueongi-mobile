import { StyleSheet } from "react-native";
import { colors, font, fontSize, spacing, TOUCH_TARGET } from "../../common/lib/theme";

const ROW_MIN_HEIGHT: number = 56;

export const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing(2),
    minHeight: ROW_MIN_HEIGHT,
    borderBottomWidth: 1,
    borderBottomColor: colors.adBandBorder,
  },
  check: {
    flex: 1,
    minWidth: 0,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing(3),
    paddingVertical: spacing(2),
  },
  texts: { flex: 1 },
  label: { color: colors.text, ...font.regular, fontSize: fontSize.body, lineHeight: 22 },
  tagRequired: { color: colors.primary, ...font.bold },
  tagOptional: { color: colors.textDim, ...font.bold },
  sub: { color: colors.textDim, ...font.regular, fontSize: fontSize.small, lineHeight: 20 },
  view: { height: TOUCH_TARGET, paddingHorizontal: 6, justifyContent: "center" },
  viewText: { color: colors.textDim, ...font.regular, fontSize: fontSize.note, textDecorationLine: "underline" },
});
