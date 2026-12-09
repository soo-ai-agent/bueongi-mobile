import { StyleSheet } from "react-native";
import { colors, font, fontSize, getSpacing } from "../../lib/theme";

const PLACEHOLDER_RADIUS: number = 6;

const band = { backgroundColor: colors.adBand };
const topLine = { borderTopWidth: 1, borderTopColor: colors.adBandBorder };

export const styles = StyleSheet.create({
  fullWidthBand: { ...band, ...topLine },
  band,
  labelRow: {
    ...topLine,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: getSpacing(3),
    paddingTop: 3,
    paddingBottom: 1,
  },
  label: { color: colors.textWeak, fontSize: 9, ...font.extrabold, letterSpacing: 0.4 },
  frame: { alignItems: "center", justifyContent: "center" },
  placeholder: {
    height: 54,
    margin: getSpacing(1),
    borderStyle: "dashed",
    borderWidth: 1,
    borderColor: colors.outline,
    borderRadius: PLACEHOLDER_RADIUS,
    alignItems: "center",
    justifyContent: "center",
  },
  placeholderText: { color: colors.textWeak, fontSize: fontSize.caption, ...font.semibold },
});
