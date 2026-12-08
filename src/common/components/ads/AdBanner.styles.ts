import { StyleSheet } from "react-native";
import { colors, font, fontSize, spacing } from "../../lib/theme";

const PLACEHOLDER_RADIUS: number = 6;

export const styles = StyleSheet.create({
  fullWidthBand: { backgroundColor: colors.adBand, borderTopWidth: 1, borderTopColor: colors.adBandBorder },
  labelRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: spacing(3),
    paddingTop: 3,
    paddingBottom: 1,
  },
  label: { color: colors.textMuted, fontSize: 9, ...font.extrabold, letterSpacing: 0.4 },
  frame: { alignItems: "center", justifyContent: "center" },
  placeholder: {
    height: 54,
    margin: spacing(1),
    borderStyle: "dashed",
    borderWidth: 1,
    borderColor: colors.outline,
    borderRadius: PLACEHOLDER_RADIUS,
    alignItems: "center",
    justifyContent: "center",
  },
  placeholderText: { color: colors.textMuted, fontSize: fontSize.caption, ...font.semibold },
});
