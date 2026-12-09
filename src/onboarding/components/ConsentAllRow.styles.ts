import { StyleSheet } from "react-native";
import { colors, font, fontSize, radius, getSpacing } from "../../common/lib/theme";

const ALL_MIN_HEIGHT: number = 60;

export const styles = StyleSheet.create({
  all: {
    flexDirection: "row",
    alignItems: "center",
    gap: getSpacing(3),
    minHeight: ALL_MIN_HEIGHT,
    paddingHorizontal: getSpacing(4),
    backgroundColor: colors.backgroundRaised,
    borderRadius: radius.medium,
  },
  allTitle: { color: colors.text, fontSize: fontSize.button, lineHeight: 26, ...font.bold },
  allSubtitle: { color: colors.textDim, ...font.regular, fontSize: fontSize.small, lineHeight: 20 },
});
