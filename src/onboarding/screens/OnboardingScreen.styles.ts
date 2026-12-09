import { StyleSheet } from "react-native";
import { colors, font, fontSize, getSpacing, TOUCH_TARGET } from "../../common/lib/theme";

const DESCRIPTION_MINIMUM_HEIGHT: number = 45;

export const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
    paddingHorizontal: getSpacing(5),
    paddingTop: getSpacing(3),
    paddingBottom: getSpacing(6),
  },
  topBar: { height: TOUCH_TARGET, flexDirection: "row", justifyContent: "flex-end" },
  skipButton: { height: TOUCH_TARGET, paddingHorizontal: getSpacing(2), justifyContent: "center" },
  skipText: { color: colors.textDim, fontSize: fontSize.body, ...font.semibold },
  textBlock: { gap: 10, paddingTop: getSpacing(5), paddingBottom: getSpacing(6) },
  title: { color: colors.text, fontSize: fontSize.display, lineHeight: 35, ...font.bold, letterSpacing: -0.5 },
  description: {
    color: colors.textDim,
    ...font.regular,
    fontSize: fontSize.body,
    lineHeight: 22,
    minHeight: DESCRIPTION_MINIMUM_HEIGHT,
  },
});
