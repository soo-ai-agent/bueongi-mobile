import { StyleSheet } from "react-native";
import { colors, font, fontSize, radius, getSpacing } from "../../common/lib/theme";

export const styles = StyleSheet.create({
  safe: { position: "absolute", top: 0, left: 0, right: 0 },
  card: {
    height: 56,
    flexDirection: "row",
    alignItems: "center",
    gap: getSpacing(1),
    marginHorizontal: getSpacing(4),
    marginTop: getSpacing(4),
    paddingLeft: 6,
    paddingRight: getSpacing(4),
    backgroundColor: colors.backgroundRaised,
    borderRadius: radius.medium,
    shadowColor: colors.shadow,
    shadowOpacity: 0.5,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 8 },
    elevation: 8,
  },
  body: { flex: 1, minWidth: 0 },
  caption: { color: colors.textDim, ...font.regular, fontSize: fontSize.small, lineHeight: 17 },
  title: { color: colors.text, fontSize: fontSize.label, lineHeight: 21, ...font.semibold },
});
