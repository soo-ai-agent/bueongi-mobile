import { StyleSheet } from "react-native";
import { colors, fontSize, radius, spacing } from "../../common/lib/theme";

const OWL_CIRCLE_SIZE: number = 232;
const OWL_SIZE: number = 160;

export const styles = StyleSheet.create({
  container: {
    flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.bg
  },
  owlCircle: {
    width: OWL_CIRCLE_SIZE, height: OWL_CIRCLE_SIZE, borderRadius: radius.full, backgroundColor: colors.bgElevated,
    alignItems: "center", justifyContent: "center"
  },
  owl: { width: OWL_SIZE, height: OWL_SIZE },
  textBlock: { marginTop: spacing(5), alignItems: "center", gap: 6 },
  title: {
    color: colors.text, fontSize: fontSize.hero, lineHeight: 40, fontWeight: "800", letterSpacing: -0.6
  },
  titleFont: { fontFamily: "Jua_400Regular", fontWeight: "normal", letterSpacing: 0 },
  description: {
    color: colors.textDim, fontSize: fontSize.label, lineHeight: 24, textAlign: "center"
  },
  descriptionFont: { fontFamily: "GowunDodum_400Regular" },
  version: {
    position: "absolute", bottom: spacing(12), color: colors.textMuted, fontSize: fontSize.caption, fontWeight: "500"
  },
});
