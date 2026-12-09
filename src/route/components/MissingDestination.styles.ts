import { StyleSheet } from "react-native";
import { colors, font, fontSize, radius, getSpacing } from "../../common/lib/theme";

export const MISSING_ICON_SIZE: number = 32;

export const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: getSpacing(5),
    gap: getSpacing(3),
  },
  iconCircle: {
    width: 64,
    height: 64,
    borderRadius: radius.full,
    backgroundColor: colors.panel,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: getSpacing(1),
  },
  title: { color: colors.text, fontSize: fontSize.title, lineHeight: 30, ...font.bold, textAlign: "center" },
  description: {
    color: colors.textDim,
    ...font.regular,
    fontSize: fontSize.body,
    lineHeight: 22,
    textAlign: "center",
    marginBottom: getSpacing(5),
  },
  action: { width: "100%" },
});
