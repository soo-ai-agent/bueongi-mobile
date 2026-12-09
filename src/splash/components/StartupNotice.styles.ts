import { StyleSheet } from "react-native";
import { colors, font, fontSize, radius, getSpacing } from "../../common/lib/theme";

export const styles = StyleSheet.create({
  container: {
    alignSelf: "stretch",
    marginTop: getSpacing(8),
    marginHorizontal: getSpacing(5),
    padding: getSpacing(5),
    borderRadius: radius.large,
    backgroundColor: colors.backgroundRaised,
    alignItems: "center",
  },
  title: { color: colors.text, fontSize: fontSize.heading, ...font.bold, textAlign: "center" },
  body: {
    marginTop: getSpacing(2),
    color: colors.textDim,
    ...font.regular,
    fontSize: fontSize.body,
    lineHeight: 22,
    textAlign: "center",
  },
  actions: { alignSelf: "stretch", marginTop: getSpacing(4) },
});
