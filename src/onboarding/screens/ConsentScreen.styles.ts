import { StyleSheet } from "react-native";
import { colors, font, fontSize, radius, spacing, TOUCH_TARGET } from "../../common/lib/theme";

const ALL_MIN_HEIGHT: number = 60;

export const BACK_ICON_SIZE: number = 24;

export const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.bg,
    paddingHorizontal: spacing(5),
    paddingTop: spacing(2),
    paddingBottom: spacing(6),
    gap: spacing(5),
  },
  backButton: {
    width: TOUCH_TARGET,
    height: TOUCH_TARGET,
    marginLeft: -10,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radius.sm,
  },
  backSpacer: { height: TOUCH_TARGET },
  content: { gap: spacing(5) },
  header: { gap: spacing(2) },
  title: { color: colors.text, fontSize: fontSize.headline, lineHeight: 32, ...font.bold },
  description: { color: colors.textDim, ...font.regular, fontSize: fontSize.body, lineHeight: 22 },
  all: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing(3),
    minHeight: ALL_MIN_HEIGHT,
    paddingHorizontal: spacing(4),
    backgroundColor: colors.bgElevated,
    borderRadius: radius.md,
  },
  allTitle: { color: colors.text, fontSize: fontSize.button, lineHeight: 26, ...font.bold },
  allSub: { color: colors.textDim, ...font.regular, fontSize: fontSize.small, lineHeight: 20 },
  items: { paddingHorizontal: spacing(1) },
});
