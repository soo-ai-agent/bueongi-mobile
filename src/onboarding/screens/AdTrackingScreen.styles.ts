import { StyleSheet } from "react-native";
import { colors, font, fontSize, radius, getSpacing } from "../../common/lib/theme";

const OWL_CIRCLE_SIZE: number = 168;
const OWL_SIZE: number = 140;
const TEXT_LINE_HEIGHT: number = 22;

export const POINT_ICON_SIZE: number = 20;

export const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
    paddingHorizontal: getSpacing(5),
    paddingTop: getSpacing(14),
    paddingBottom: getSpacing(6),
    gap: getSpacing(6),
  },
  owlCircle: {
    alignSelf: "center",
    width: OWL_CIRCLE_SIZE,
    height: OWL_CIRCLE_SIZE,
    borderRadius: radius.full,
    backgroundColor: colors.backgroundRaised,
    alignItems: "center",
    justifyContent: "center",
  },
  owl: { width: OWL_SIZE, height: OWL_SIZE },
  header: { gap: getSpacing(2) },
  title: { color: colors.text, fontSize: fontSize.headline, lineHeight: 32, ...font.bold },
  description: { color: colors.textDim, ...font.regular, fontSize: fontSize.body, lineHeight: TEXT_LINE_HEIGHT },
  card: { gap: 14, padding: getSpacing(4), backgroundColor: colors.backgroundRaised, borderRadius: radius.large },
  point: { flexDirection: "row", alignItems: "flex-start", gap: 10 },
  pointIcon: { height: TEXT_LINE_HEIGHT, justifyContent: "center" },
  pointText: { flex: 1, color: colors.text, ...font.regular, fontSize: fontSize.body, lineHeight: TEXT_LINE_HEIGHT },
  note: { color: colors.textDim, ...font.regular, fontSize: fontSize.small, lineHeight: 20 },
  footer: { marginTop: "auto" },
});
