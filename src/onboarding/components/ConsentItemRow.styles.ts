import { StyleSheet, type TextStyle } from "react-native";
import { colors, font, fontSize, getSpacing, TOUCH_TARGET } from "../../common/lib/theme";

const ROW_MINIMUM_HEIGHT: number = 56;

export const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: getSpacing(2),
    minHeight: ROW_MINIMUM_HEIGHT,
    borderBottomWidth: 1,
    borderBottomColor: colors.adBandBorder,
  },
  check: {
    flex: 1,
    minWidth: 0,
    flexDirection: "row",
    alignItems: "center",
    gap: getSpacing(3),
    paddingVertical: getSpacing(2),
  },
  texts: { flex: 1 },
  label: { color: colors.text, ...font.regular, fontSize: fontSize.body, lineHeight: 22 },
  tagRequired: { color: colors.primary, ...font.bold },
  tagOptional: { color: colors.textDim, ...font.bold },
  subtitle: { color: colors.textDim, ...font.regular, fontSize: fontSize.small, lineHeight: 20 },
  view: { height: TOUCH_TARGET, paddingHorizontal: 6, justifyContent: "center" },
  viewText: { color: colors.textDim, ...font.regular, fontSize: fontSize.note, textDecorationLine: "underline" },
});

export function getTagStyle(isRequired: boolean): TextStyle {
  if (isRequired) {
    return styles.tagRequired;
  }
  return styles.tagOptional;
}
