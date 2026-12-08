import { StyleSheet } from "react-native";
import { colors, font, fontSize, radius, spacing } from "../../common/lib/theme";

export const styles = StyleSheet.create({
  container: {
    alignSelf: "stretch",
    marginTop: spacing(8),
    marginHorizontal: spacing(5),
    padding: spacing(5),
    borderRadius: radius.lg,
    backgroundColor: colors.bgElevated,
    alignItems: "center",
  },
  title: { color: colors.text, fontSize: fontSize.heading, ...font.bold, textAlign: "center" },
  body: {
    marginTop: spacing(2),
    color: colors.textDim,
    ...font.regular,
    fontSize: fontSize.body,
    lineHeight: 22,
    textAlign: "center",
  },
  actions: { alignSelf: "stretch", marginTop: spacing(4) },
});
