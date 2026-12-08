import { StyleSheet } from "react-native";
import { colors, font, fontSize, radius, spacing } from "../../common/lib/theme";

export const STATE_ICON_SIZE: number = 26;

export const styles = StyleSheet.create({
  resultList: { gap: spacing(1) },
  resultCount: { color: colors.textDim, fontSize: fontSize.small, ...font.semibold, paddingBottom: spacing(1) },
  stateBox: {
    alignItems: "flex-start",
    gap: spacing(3),
    paddingVertical: spacing(3),
    paddingHorizontal: spacing(1),
  },
  stateIcon: {
    width: 56,
    height: 56,
    borderRadius: radius.full,
    backgroundColor: colors.bgElevated,
    alignItems: "center",
    justifyContent: "center",
  },
  stateTitle: { color: colors.text, fontSize: fontSize.heading, lineHeight: 25, ...font.bold },
  stateDesc: { color: colors.textDim, ...font.regular, fontSize: fontSize.body, lineHeight: 22 },
  retry: { alignSelf: "stretch", marginTop: spacing(1) },
});
