import { StyleSheet } from "react-native";
import { colors, font, fontSize, radius, getSpacing, TOUCH_TARGET } from "../../common/lib/theme";

const ALL_MINIMUM_HEIGHT: number = 60;

export const BACK_ICON_SIZE: number = 24;

export const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
    paddingHorizontal: getSpacing(5),
    paddingTop: getSpacing(2),
    paddingBottom: getSpacing(6),
    gap: getSpacing(5),
  },
  backButton: {
    width: TOUCH_TARGET,
    height: TOUCH_TARGET,
    marginLeft: -10,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radius.small,
  },
  backSpacer: { height: TOUCH_TARGET },
  content: { gap: getSpacing(5) },
  header: { gap: getSpacing(2) },
  title: { color: colors.text, fontSize: fontSize.headline, lineHeight: 32, ...font.bold },
  description: { color: colors.textDim, ...font.regular, fontSize: fontSize.body, lineHeight: 22 },
  all: {
    flexDirection: "row",
    alignItems: "center",
    gap: getSpacing(3),
    minHeight: ALL_MINIMUM_HEIGHT,
    paddingHorizontal: getSpacing(4),
    backgroundColor: colors.backgroundRaised,
    borderRadius: radius.medium,
  },
  allTitle: { color: colors.text, fontSize: fontSize.button, lineHeight: 26, ...font.bold },
  allSubtitle: { color: colors.textDim, ...font.regular, fontSize: fontSize.small, lineHeight: 20 },
  items: { paddingHorizontal: getSpacing(1) },
});
