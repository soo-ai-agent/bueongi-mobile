import { StyleSheet } from "react-native";
import { colors, font, fontSize, spacing, TOUCH_TARGET } from "../../common/lib/theme";

const DESCRIPTION_MIN_HEIGHT: number = 45;

export const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.bg,
    paddingHorizontal: spacing(5),
    paddingTop: spacing(3),
    paddingBottom: spacing(6),
  },
  topBar: { height: TOUCH_TARGET, flexDirection: "row", justifyContent: "flex-end" },
  skipButton: { height: TOUCH_TARGET, paddingHorizontal: spacing(2), justifyContent: "center" },
  skipText: { color: colors.textDim, fontSize: fontSize.body, ...font.semibold },
  textBlock: { gap: 10, paddingTop: spacing(5), paddingBottom: spacing(6) },
  title: { color: colors.text, fontSize: fontSize.display, lineHeight: 35, ...font.bold, letterSpacing: -0.5 },
  description: {
    color: colors.textDim,
    ...font.regular,
    fontSize: fontSize.body,
    lineHeight: 22,
    minHeight: DESCRIPTION_MIN_HEIGHT,
  },
});
