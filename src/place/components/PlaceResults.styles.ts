import { StyleSheet } from "react-native";
import { colors, font, fontSize, radius, getSpacing } from "../../common/lib/theme";

export const STATE_ICON_SIZE: number = 26;

export const styles = StyleSheet.create({
  resultList: { gap: getSpacing(1) },
  resultCount: { color: colors.textDim, fontSize: fontSize.small, ...font.semibold, paddingBottom: getSpacing(1) },
  stateBox: {
    alignItems: "flex-start",
    gap: getSpacing(3),
    paddingVertical: getSpacing(3),
    paddingHorizontal: getSpacing(1),
  },
  stateIcon: {
    width: 56,
    height: 56,
    borderRadius: radius.full,
    backgroundColor: colors.backgroundRaised,
    alignItems: "center",
    justifyContent: "center",
  },
  stateTitle: { color: colors.text, fontSize: fontSize.heading, lineHeight: 25, ...font.bold },
  stateDescription: { color: colors.textDim, ...font.regular, fontSize: fontSize.body, lineHeight: 22 },
  retry: { alignSelf: "stretch", marginTop: getSpacing(1) },
});
