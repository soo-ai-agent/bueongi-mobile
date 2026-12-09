import { StyleSheet } from "react-native";
import { colors, font, fontSize, radius, getSpacing } from "../../common/lib/theme";

const OWL_CIRCLE_SIZE: number = 232;
const OWL_SIZE: number = 160;

export const styles = StyleSheet.create({
  container: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.background },
  owlCircle: {
    width: OWL_CIRCLE_SIZE,
    height: OWL_CIRCLE_SIZE,
    borderRadius: radius.full,
    backgroundColor: colors.backgroundRaised,
    alignItems: "center",
    justifyContent: "center",
  },
  owl: { width: OWL_SIZE, height: OWL_SIZE },
  textBlock: { marginTop: getSpacing(5), alignItems: "center", gap: 6 },
  title: { color: colors.text, fontSize: fontSize.biggest, lineHeight: 40, ...font.extrabold, letterSpacing: -0.6 },
  description: {
    color: colors.textDim,
    ...font.regular,
    fontSize: fontSize.label,
    lineHeight: 24,
    textAlign: "center",
  },
});
